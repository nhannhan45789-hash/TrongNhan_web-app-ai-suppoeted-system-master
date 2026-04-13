import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Message } from "./message.entity";
import { CreateMessageDto } from "./dto/create-message.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import { Conversation } from "../conversation/conversation.entity";

@Injectable()
export class MessageService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
  ) {}

  async create(createMessageDto: CreateMessageDto): Promise<Message> {
    // Verify conversation exists
    const conversation = await this.conversationRepository.findOne({
      where: { id: createMessageDto.conversationId },
    });

    if (!conversation) {
      throw new NotFoundException(
        `Conversation with ID ${createMessageDto.conversationId} not found`,
      );
    }

    const message = this.messageRepository.create(createMessageDto);
    return this.messageRepository.save(message);
  }

  async findAll(conversationId?: number): Promise<Message[]> {
    const queryBuilder = this.messageRepository
      .createQueryBuilder("message")
      .leftJoinAndSelect("message.conversation", "conversation");

    if (conversationId) {
      queryBuilder.where("message.conversationId = :conversationId", {
        conversationId,
      });
    }

    queryBuilder.orderBy("message.createdAt", "ASC");

    return queryBuilder.getMany();
  }

  async findOne(id: number): Promise<Message> {
    const message = await this.messageRepository.findOne({
      where: { id },
      relations: ["conversation"],
    });

    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }

    return message;
  }

  async update(
    id: number,
    updateMessageDto: UpdateMessageDto,
  ): Promise<Message> {
    const message = await this.findOne(id);

    // If conversationId is being updated, verify conversation exists
    if (updateMessageDto.conversationId) {
      const conversation = await this.conversationRepository.findOne({
        where: { id: updateMessageDto.conversationId },
      });

      if (!conversation) {
        throw new NotFoundException(
          `Conversation with ID ${updateMessageDto.conversationId} not found`,
        );
      }
    }

    Object.assign(message, updateMessageDto);
    return this.messageRepository.save(message);
  }

  async remove(id: number): Promise<Message> {
    const message = await this.findOne(id);
    return this.messageRepository.remove(message);
  }

  async removeByConversationId(
    conversationId: number,
  ): Promise<{ deletedCount: number }> {
    // Verify conversation exists
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new NotFoundException(
        `Conversation with ID ${conversationId} not found`,
      );
    }

    // Delete all messages for this conversation
    const result = await this.messageRepository.delete({ conversationId });
    return { deletedCount: result.affected || 0 };
  }
}
