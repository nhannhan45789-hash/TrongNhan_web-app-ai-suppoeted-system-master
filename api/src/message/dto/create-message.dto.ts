import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsNumber, IsEnum } from "class-validator";
import { SenderType } from "../../constants/message.constant";

export class CreateMessageDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  conversationId: number;

  @ApiProperty({ example: "Nội dung tin nhắn" })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ enum: SenderType, example: SenderType.Customer })
  @IsEnum(SenderType)
  @IsNotEmpty()
  senderType: SenderType;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  senderId: number;
}
