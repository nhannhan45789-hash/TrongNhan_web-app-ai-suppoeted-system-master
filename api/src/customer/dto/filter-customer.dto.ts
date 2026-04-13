import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, IsEmail } from "class-validator";

export class FilterCustomerDto {
  @ApiProperty({ required: false, example: "Nguyễn" })
  @IsString()
  @IsOptional()
  fullName?: string;

  @ApiProperty({ required: false, example: "customer@example.com" })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ required: false, example: "0123456789" })
  @IsString()
  @IsOptional()
  phone?: string;
}
