import { ApiProperty } from "@nestjs/swagger";
import {
  IsNumber,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsString,
} from "class-validator";
import { Transform } from "class-transformer";
import { SenderType } from "../../constants/message.constant";

export class UploadAudioDto {
  @ApiProperty({ example: 1, description: "ID của conversation" })
  @Transform(({ value }) => parseInt(value, 10))
  @IsNumber()
  @IsNotEmpty()
  conversationId: number;

  @ApiProperty({
    enum: SenderType,
    example: SenderType.Staff,
    description: "Loại người gửi",
  })
  @IsEnum(SenderType)
  @IsNotEmpty()
  senderType: SenderType;

  @ApiProperty({
    example: 1,
    description: "ID của người gửi (staffId hoặc customerId)",
  })
  @Transform(({ value }) => parseInt(value, 10))
  @IsNumber()
  @IsNotEmpty()
  senderId: number;

  @ApiProperty({
    example: "vi",
    required: false,
    description: "Mã ngôn ngữ (mặc định: vi)",
  })
  @IsString()
  @IsOptional()
  languageCode?: string;
}
