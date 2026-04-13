import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { hash } from "bcrypt";
import { User } from "../user/user.entity";
import { Customer } from "../customer/customer.entity";
import { UserRole } from "../constants/user.constant";

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async seed(): Promise<void> {
    console.log("Starting seed...");

    // Check if data already exists
    const existingUsers = await this.userRepository.count();
    const existingCustomers = await this.customerRepository.count();

    if (existingUsers > 0 || existingCustomers > 0) {
      console.log(
        `Database already contains data (Users: ${existingUsers}, Customers: ${existingCustomers}). Skipping seed.`,
      );
      return;
    }

    // Seed Users
    // Password: password123
    const password = "password123";
    const hashedPassword = await hash(password, 10);

    const users = [
      {
        name: "Admin User",
        phone: "0123456789",
        email: "admin@example.com",
        password: hashedPassword,
        role: UserRole.Admin,
      },
      {
        name: "Staff User 1",
        phone: "0123456788",
        email: "staff1@example.com",
        password: hashedPassword,
        role: UserRole.Staff,
      },
      {
        name: "Staff User 2",
        phone: "0123456787",
        email: "staff2@example.com",
        password: hashedPassword,
        role: UserRole.Staff,
      },
    ];

    const userEntities = this.userRepository.create(users);
    await this.userRepository.save(userEntities);
    console.log(`✓ Seeded ${users.length} users`);

    // Seed Customers
    // Password: password123
    const customers = [
      {
        fullName: "Nguyễn Văn A",
        dateOfBirth: new Date("1990-01-15"),
        phone: "0987654321",
        email: "nguyenvana@example.com",
        address: "123 Đường ABC, Quận 1, TP.HCM",
        password: hashedPassword,
      },
      {
        fullName: "Trần Thị B",
        dateOfBirth: new Date("1985-05-20"),
        phone: "0987654322",
        email: "tranthib@example.com",
        address: "456 Đường XYZ, Quận 2, TP.HCM",
        password: hashedPassword,
      },
      {
        fullName: "Lê Văn C",
        dateOfBirth: new Date("1992-08-10"),
        phone: "0987654323",
        email: "levanc@example.com",
        address: "789 Đường DEF, Quận 3, TP.HCM",
        password: hashedPassword,
      },
      {
        fullName: "Phạm Thị D",
        dateOfBirth: new Date("1988-12-25"),
        phone: "0987654324",
        email: "phamthid@example.com",
        address: "321 Đường GHI, Quận 4, TP.HCM",
        password: hashedPassword,
      },
      {
        fullName: "Hoàng Văn E",
        dateOfBirth: new Date("1995-03-30"),
        phone: "0987654325",
        email: "hoangvane@example.com",
        address: "654 Đường JKL, Quận 5, TP.HCM",
        password: hashedPassword,
      },
    ];

    const customerEntities = this.customerRepository.create(customers);
    await this.customerRepository.save(customerEntities);
    console.log(`✓ Seeded ${customers.length} customers`);

    console.log("Seed completed successfully!");
  }
}
