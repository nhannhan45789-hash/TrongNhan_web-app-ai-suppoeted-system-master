import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../user/user.entity";
import { Customer } from "../customer/customer.entity";
import { LoginDto } from "./dto/login.dto";
import { RegisterCustomerDto } from "./dto/register-customer.dto";
import { JwtService } from "../utils/jwt.service";
import { compare, hash } from "bcrypt";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    loginDto: LoginDto,
  ): Promise<{ token: string; user: Partial<User> }> {
    const { email, password } = loginDto;

    // Find user by email
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // Verify password
    const isPasswordValid = await compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // Generate JWT token
    const token = this.jwtService.generateToken(user, "user");

    // Return token and user info (excluding password)
    const { password: _, ...userWithoutPassword } = user;
    return {
      token,
      user: userWithoutPassword,
    };
  }

  async customerLogin(
    loginDto: LoginDto,
  ): Promise<{ token: string; customer: Partial<Customer> }> {
    const { email, password } = loginDto;

    // Find customer by email
    const customer = await this.customerRepository.findOne({
      where: { email },
    });

    if (!customer) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // Verify password
    const isPasswordValid = await compare(password, customer.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // Generate JWT token
    const token = this.jwtService.generateToken(customer, "customer");

    // Return token and customer info (excluding password)
    const { password: _, ...customerWithoutPassword } = customer;
    return {
      token,
      customer: customerWithoutPassword,
    };
  }

  async registerCustomer(
    registerDto: RegisterCustomerDto,
  ): Promise<{ token: string; customer: Partial<Customer> }> {
    // Check if customer with email already exists
    const existingCustomerByEmail = await this.customerRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingCustomerByEmail) {
      throw new ConflictException("Email already exists");
    }

    // Check if customer with phone already exists
    const existingCustomerByPhone = await this.customerRepository.findOne({
      where: { phone: registerDto.phone },
    });

    if (existingCustomerByPhone) {
      throw new ConflictException("Phone number already exists");
    }

    // Hash password before saving
    const hashedPassword = await hash(registerDto.password, 10);

    // Create customer with hashed password
    const customer = this.customerRepository.create({
      ...registerDto,
      dateOfBirth: new Date(registerDto.dateOfBirth),
      password: hashedPassword,
    });

    const savedCustomer = await this.customerRepository.save(customer);

    // Generate JWT token
    const token = this.jwtService.generateToken(savedCustomer, "customer");

    // Return token and customer info (excluding password)
    const { password: _, ...customerWithoutPassword } = savedCustomer;
    return {
      token,
      customer: customerWithoutPassword,
    };
  }
}
