import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like } from "typeorm";
import { Customer } from "./customer.entity";
import { CreateCustomerDto } from "./dto/create-customer.dto";
import { UpdateCustomerDto } from "./dto/update-customer.dto";
import { FilterCustomerDto } from "./dto/filter-customer.dto";
import { hash } from "bcrypt";

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async create(createCustomerDto: CreateCustomerDto): Promise<Customer> {
    // Check if customer with email already exists
    const existingCustomerByEmail = await this.customerRepository.findOne({
      where: { email: createCustomerDto.email },
    });

    if (existingCustomerByEmail) {
      throw new ConflictException("Email already exists");
    }

    // Check if customer with phone already exists
    const existingCustomerByPhone = await this.customerRepository.findOne({
      where: { phone: createCustomerDto.phone },
    });

    if (existingCustomerByPhone) {
      throw new ConflictException("Phone number already exists");
    }

    // Hash password before saving
    const hashedPassword = await hash(createCustomerDto.password, 10);

    // Create customer with hashed password
    const customer = this.customerRepository.create({
      ...createCustomerDto,
      dateOfBirth: new Date(createCustomerDto.dateOfBirth),
      password: hashedPassword,
    });

    return this.customerRepository.save(customer);
  }

  async findAll(filterDto?: FilterCustomerDto): Promise<Customer[]> {
    const queryBuilder = this.customerRepository.createQueryBuilder("customer");

    if (filterDto?.fullName) {
      queryBuilder.where("customer.fullName LIKE :fullName", {
        fullName: `%${filterDto.fullName}%`,
      });
    }

    if (filterDto?.email) {
      queryBuilder.andWhere("customer.email LIKE :email", {
        email: `%${filterDto.email}%`,
      });
    }

    if (filterDto?.phone) {
      queryBuilder.andWhere("customer.phone LIKE :phone", {
        phone: `%${filterDto.phone}%`,
      });
    }

    return queryBuilder.getMany();
  }

  async findOne(id: number): Promise<Customer> {
    const customer = await this.customerRepository.findOne({
      where: { id },
      relations: ["conversations"],
    });

    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }

    return customer;
  }

  async findByEmail(email: string): Promise<Customer> {
    const customer = await this.customerRepository.findOne({
      where: { email },
    });

    if (!customer) {
      throw new NotFoundException(`Customer with email ${email} not found`);
    }

    return customer;
  }

  async update(
    id: number,
    updateCustomerDto: UpdateCustomerDto,
  ): Promise<Customer> {
    const customer = await this.findOne(id);

    // If email is being updated, check if it already exists
    if (updateCustomerDto.email && updateCustomerDto.email !== customer.email) {
      const existingCustomer = await this.customerRepository.findOne({
        where: { email: updateCustomerDto.email },
      });

      if (existingCustomer) {
        throw new ConflictException("Email already exists");
      }
    }

    // If phone is being updated, check if it already exists
    if (updateCustomerDto.phone && updateCustomerDto.phone !== customer.phone) {
      const existingCustomer = await this.customerRepository.findOne({
        where: { phone: updateCustomerDto.phone },
      });

      if (existingCustomer) {
        throw new ConflictException("Phone number already exists");
      }
    }

    // If password is being updated, hash it
    if (updateCustomerDto.password) {
      updateCustomerDto.password = await hash(updateCustomerDto.password, 10);
    }

    // If dateOfBirth is being updated, convert it to Date
    if (updateCustomerDto.dateOfBirth) {
      const dateOfBirth = new Date(updateCustomerDto.dateOfBirth);
      if (isNaN(dateOfBirth.getTime())) {
        throw new BadRequestException("Invalid dateOfBirth format");
      }
      updateCustomerDto.dateOfBirth = dateOfBirth as unknown as string;
    }

    Object.assign(customer, updateCustomerDto);
    return this.customerRepository.save(customer);
  }

  async remove(id: number): Promise<Customer> {
    const customer = await this.findOne(id);
    return this.customerRepository.remove(customer);
  }
}
