import { ApiProperty } from "@nestjs/swagger";
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  IsDateString,
  IsOptional,
} from "class-validator";

export class RegisterCustomerDto {
  @ApiProperty({ example: "Nguyễn Văn A" })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: "1990-01-01" })
  @IsDateString()
  @IsNotEmpty()
  dateOfBirth: string;

  @ApiProperty({ example: "0123456789" })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: "customer@example.com" })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: "123 Đường ABC, Quận XYZ, TP.HCM", required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: "123456" })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
