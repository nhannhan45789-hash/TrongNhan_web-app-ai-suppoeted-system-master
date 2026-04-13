import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  UseGuards,
} from "@nestjs/common";
import { MessageService } from "./message.service";
import { CreateMessageDto } from "./dto/create-message.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { Message } from "./message.entity";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { UserRole } from "../constants/user.constant";

@ApiTags("messages")
@Controller("messages")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Post()
  @Roles(UserRole.Admin, UserRole.Staff)
  @ApiOperation({ summary: "Create a new message (Admin/Staff only)" })
  @ApiResponse({
    status: 201,
    description: "Message successfully created.",
    type: Message,
  })
  @ApiResponse({ status: 400, description: "Invalid input." })
  @ApiResponse({ status: 404, description: "Conversation not found." })
  create(@Body() createMessageDto: CreateMessageDto) {
    return this.messageService.create(createMessageDto);
  }

  @Get()
  @Roles(UserRole.Admin, UserRole.Staff)
  @ApiOperation({
    summary:
      "Get all messages, optionally filtered by conversation (Admin/Staff only)",
  })
  @ApiResponse({
    status: 200,
    description: "Return all messages.",
    type: [Message],
  })
  findAll(@Query("conversationId") conversationId?: string) {
    return this.messageService.findAll(
      conversationId ? parseInt(conversationId, 10) : undefined,
    );
  }

  @Get("conversation/:conversationId")
  @Roles(UserRole.Admin, UserRole.Staff)
  @ApiOperation({
    summary: "Get all messages for a conversation (Admin/Staff only)",
  })
  @ApiResponse({
    status: 200,
    description: "Return messages for the conversation.",
    type: [Message],
  })
  findByConversation(
    @Param("conversationId", ParseIntPipe) conversationId: number,
  ) {
    return this.messageService.findAll(conversationId);
  }

  @Get(":id")
  @Roles(UserRole.Admin, UserRole.Staff)
  @ApiOperation({ summary: "Get a message by id (Admin/Staff only)" })
  @ApiResponse({
    status: 200,
    description: "Return the message.",
    type: Message,
  })
  @ApiResponse({ status: 404, description: "Message not found." })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.messageService.findOne(id);
  }

  @Patch(":id")
  @Roles(UserRole.Admin, UserRole.Staff)
  @ApiOperation({ summary: "Update a message (Admin/Staff only)" })
  @ApiResponse({
    status: 200,
    description: "Message successfully updated.",
    type: Message,
  })
  @ApiResponse({ status: 404, description: "Message not found." })
  @ApiResponse({ status: 400, description: "Invalid input." })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateMessageDto: UpdateMessageDto,
  ) {
    return this.messageService.update(id, updateMessageDto);
  }

  @Delete(":id")
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Delete a message (Admin only)" })
  @ApiResponse({ status: 200, description: "Message successfully deleted." })
  @ApiResponse({ status: 404, description: "Message not found." })
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.messageService.remove(id);
  }

  @Delete("conversation/:conversationId")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Delete all messages for a conversation (Admin only)",
  })
  @ApiResponse({
    status: 200,
    description: "All messages for the conversation successfully deleted.",
    schema: {
      type: "object",
      properties: {
        deletedCount: { type: "number" },
      },
    },
  })
  @ApiResponse({ status: 404, description: "Conversation not found." })
  removeByConversation(
    @Param("conversationId", ParseIntPipe) conversationId: number,
  ) {
    return this.messageService.removeByConversationId(conversationId);
  }
}
