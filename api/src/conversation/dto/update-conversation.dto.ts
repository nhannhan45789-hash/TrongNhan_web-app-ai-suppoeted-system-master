import { PartialType } from "@nestjs/swagger";
import { CreateConversationDto } from "./create-conversation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { ConversationStatus } from "../../constants/conversation.constant";

export class UpdateConversationDto extends PartialType(CreateConversationDto) {
  @ApiProperty({ enum: ConversationStatus, required: false })
  @IsEnum(ConversationStatus)
  @IsOptional()
  status?: ConversationStatus;
}
