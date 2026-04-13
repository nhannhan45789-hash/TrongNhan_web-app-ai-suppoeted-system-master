import { ApiProperty } from "@nestjs/swagger";
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
} from "class-validator";
import { IssueType } from "../../constants/conversation.constant";

export class CreateConversationDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  customerId: number;

  @ApiProperty({ example: 1, required: false })
  @IsNumber()
  @IsOptional()
  staffId?: number;

  @ApiProperty({ enum: IssueType, example: IssueType.Technical })
  @IsEnum(IssueType)
  @IsNotEmpty()
  issueType: IssueType;

  @ApiProperty({ example: "Tóm tắt cuộc hội thoại", required: false })
  @IsString()
  @IsOptional()
  summary?: string;
}
