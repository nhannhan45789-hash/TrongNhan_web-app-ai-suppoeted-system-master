import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "../user/user.entity";
import { Customer } from "../customer/customer.entity";
import { SeedService } from "./seed.service";

@Module({
  imports: [TypeOrmModule.forFeature([User, Customer])],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
