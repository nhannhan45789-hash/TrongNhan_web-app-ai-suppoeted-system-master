import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between } from "typeorm";
import { Conversation } from "./conversation.entity";
import { CreateConversationDto } from "./dto/create-conversation.dto";
import { UpdateConversationDto } from "./dto/update-conversation.dto";
import { FilterConversationDto } from "./dto/filter-conversation.dto";
import { Customer } from "../customer/customer.entity";
import { User } from "../user/user.entity";

@Injectable()
export class ConversationService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(
    createConversationDto: CreateConversationDto,
  ): Promise<Conversation> {
    // Verify customer exists
    const customer = await this.customerRepository.findOne({
      where: { id: createConversationDto.customerId },
    });

    if (!customer) {
      throw new NotFoundException(
        `Customer with ID ${createConversationDto.customerId} not found`,
      );
    }

    // If staffId is provided, verify staff exists
    if (createConversationDto.staffId) {
      const staff = await this.userRepository.findOne({
        where: { id: createConversationDto.staffId },
      });

      if (!staff) {
        throw new NotFoundException(
          `Staff with ID ${createConversationDto.staffId} not found`,
        );
      }
    }

    const conversation = this.conversationRepository.create(
      createConversationDto,
    );
    return this.conversationRepository.save(conversation);
  }

  async findAll(filterDto?: FilterConversationDto): Promise<Conversation[]> {
    const queryBuilder = this.conversationRepository
      .createQueryBuilder("conversation")
      .leftJoinAndSelect("conversation.customer", "customer")
      .leftJoinAndSelect("conversation.staff", "staff")
      .leftJoinAndSelect("conversation.messages", "messages");

    if (filterDto?.startDate && filterDto?.endDate) {
      queryBuilder.andWhere(
        "conversation.createdAt BETWEEN :startDate AND :endDate",
        {
          startDate: filterDto.startDate,
          endDate: filterDto.endDate,
        },
      );
    } else if (filterDto?.startDate) {
      queryBuilder.andWhere("conversation.createdAt >= :startDate", {
        startDate: filterDto.startDate,
      });
    } else if (filterDto?.endDate) {
      queryBuilder.andWhere("conversation.createdAt <= :endDate", {
        endDate: filterDto.endDate,
      });
    }

    if (filterDto?.issueType) {
      queryBuilder.andWhere("conversation.issueType = :issueType", {
        issueType: filterDto.issueType,
      });
    }

    if (filterDto?.status) {
      queryBuilder.andWhere("conversation.status = :status", {
        status: filterDto.status,
      });
    }

    if (filterDto?.staffId) {
      queryBuilder.andWhere("conversation.staffId = :staffId", {
        staffId: filterDto.staffId,
      });
    }

    if (filterDto?.customerId) {
      queryBuilder.andWhere("conversation.customerId = :customerId", {
        customerId: filterDto.customerId,
      });
    }

    queryBuilder.orderBy("conversation.createdAt", "DESC");

    return queryBuilder.getMany();
  }

  async findOne(id: number): Promise<Conversation> {
    const conversation = await this.conversationRepository.findOne({
      where: { id },
      relations: ["customer", "staff", "messages"],
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation with ID ${id} not found`);
    }

    return conversation;
  }

  async update(
    id: number,
    updateConversationDto: UpdateConversationDto,
  ): Promise<Conversation> {
    const conversation = await this.findOne(id);

    // If customerId is being updated, verify customer exists
    if (updateConversationDto.customerId) {
      const customer = await this.customerRepository.findOne({
        where: { id: updateConversationDto.customerId },
      });

      if (!customer) {
        throw new NotFoundException(
          `Customer with ID ${updateConversationDto.customerId} not found`,
        );
      }
    }

    // If staffId is being updated, verify staff exists
    if (updateConversationDto.staffId !== undefined) {
      if (updateConversationDto.staffId !== null) {
        const staff = await this.userRepository.findOne({
          where: { id: updateConversationDto.staffId },
        });

        if (!staff) {
          throw new NotFoundException(
            `Staff with ID ${updateConversationDto.staffId} not found`,
          );
        }
      }
    }

    Object.assign(conversation, updateConversationDto);
    return this.conversationRepository.save(conversation);
  }

  async remove(id: number): Promise<Conversation> {
    const conversation = await this.findOne(id);
    return this.conversationRepository.remove(conversation);
  }
}
