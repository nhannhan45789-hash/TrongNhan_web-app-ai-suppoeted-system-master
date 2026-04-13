import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsEnum, IsNumber, IsDateString } from "class-validator";
import {
  IssueType,
  ConversationStatus,
} from "../../constants/conversation.constant";

export class FilterConversationDto {
  @ApiProperty({ required: false, example: "2024-01-01" })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ required: false, example: "2024-12-31" })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiProperty({ enum: IssueType, required: false })
  @IsEnum(IssueType)
  @IsOptional()
  issueType?: IssueType;

  @ApiProperty({ enum: ConversationStatus, required: false })
  @IsEnum(ConversationStatus)
  @IsOptional()
  status?: ConversationStatus;

  @ApiProperty({ required: false, example: 1 })
  @IsNumber()
  @IsOptional()
  staffId?: number;

  @ApiProperty({ required: false, example: 1 })
  @IsNumber()
  @IsOptional()
  customerId?: number;
}
