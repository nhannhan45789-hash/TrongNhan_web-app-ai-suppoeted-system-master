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
  Request,
  ForbiddenException,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ConversationService } from "./conversation.service";
import { AudioProcessingService } from "./services/audio-processing.service";
import { CreateConversationDto } from "./dto/create-conversation.dto";
import { UpdateConversationDto } from "./dto/update-conversation.dto";
import { FilterConversationDto } from "./dto/filter-conversation.dto";
import { UploadAudioDto } from "./dto/upload-audio.dto";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from "@nestjs/swagger";
import { Conversation } from "./conversation.entity";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { UserRole } from "../constants/user.constant";
import { SenderType } from "../constants/message.constant";
import { RequestUser } from "../auth/interfaces/jwt-payload.interface";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { basename, join } from "path";

@ApiTags("conversations")
@Controller("conversations")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ConversationController {
  private readonly logger = new Logger(ConversationController.name);
  constructor(
    private readonly conversationService: ConversationService,
    private readonly audioProcessingService: AudioProcessingService,
  ) {}

  @Post()
  @Roles(UserRole.Admin, UserRole.Staff)
  @ApiOperation({ summary: "Create a new conversation (Admin/Staff only)" })
  @ApiResponse({
    status: 201,
    description: "Conversation successfully created.",
    type: Conversation,
  })
  @ApiResponse({ status: 400, description: "Invalid input." })
  @ApiResponse({ status: 404, description: "Customer or Staff not found." })
  create(@Body() createConversationDto: CreateConversationDto) {
    return this.conversationService.create(createConversationDto);
  }

  @Get()
  @Roles(UserRole.Admin, UserRole.Staff)
  @ApiOperation({
    summary: "Get all conversations with filters (Admin/Staff only)",
  })
  @ApiResponse({
    status: 200,
    description: "Return all conversations.",
    type: [Conversation],
  })
  findAll(@Query() filterDto: FilterConversationDto) {
    return this.conversationService.findAll(filterDto);
  }

  @Get("customer/:customerId")
  @Roles(UserRole.Admin, UserRole.Staff)
  @ApiOperation({
    summary: "Get conversations by customer ID (Admin/Staff only)",
  })
  @ApiResponse({
    status: 200,
    description: "Return conversations for the customer.",
    type: [Conversation],
  })
  findByCustomer(
    @Param("customerId", ParseIntPipe) customerId: number,
    @Query() filterDto: FilterConversationDto,
  ) {
    return this.conversationService.findAll({
      ...filterDto,
      customerId,
    });
  }

  @Get("my-conversations")
  @ApiOperation({
    summary: "Get conversations for current customer (Customer only)",
  })
  @ApiResponse({
    status: 200,
    description: "Return conversations for the current customer.",
    type: [Conversation],
  })
  findMyConversations(
    @Query() filterDto: FilterConversationDto,
    @Request() req: { user: RequestUser },
  ) {
    // Get customerId from JWT token (user object is set by JwtAuthGuard)
    const customerId = req.user?.id;
    if (!customerId || req.user?.type !== "customer") {
      throw new ForbiddenException("Invalid customer token");
    }
    return this.conversationService.findAll({
      ...filterDto,
      customerId,
    });
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a conversation by id" })
  @ApiResponse({
    status: 200,
    description: "Return the conversation.",
    type: Conversation,
  })
  @ApiResponse({ status: 404, description: "Conversation not found." })
  async findOne(
    @Param("id", ParseIntPipe) id: number,
    @Request() req: { user: RequestUser },
  ) {
    const conversation = await this.conversationService.findOne(id);

    // If user is customer, check if conversation belongs to them
    if (req.user?.type === "customer") {
      if (conversation.customerId !== req.user.id) {
        throw new ForbiddenException(
          "Unauthorized: Conversation does not belong to this customer",
        );
      }
    }

    // Admin and Staff can view any conversation
    return conversation;
  }

  @Patch(":id")
  @Roles(UserRole.Admin, UserRole.Staff)
  @ApiOperation({ summary: "Update a conversation (Admin/Staff only)" })
  @ApiResponse({
    status: 200,
    description: "Conversation successfully updated.",
    type: Conversation,
  })
  @ApiResponse({ status: 404, description: "Conversation not found." })
  @ApiResponse({ status: 400, description: "Invalid input." })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateConversationDto: UpdateConversationDto,
  ) {
    return this.conversationService.update(id, updateConversationDto);
  }

  @Delete(":id")
  @Roles(UserRole.Admin)
  @ApiOperation({ summary: "Delete a conversation (Admin only)" })
  @ApiResponse({
    status: 200,
    description: "Conversation successfully deleted.",
  })
  @ApiResponse({ status: 404, description: "Conversation not found." })
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.conversationService.remove(id);
  }

  @Post("upload-audio")
  @Roles(UserRole.Admin, UserRole.Staff)
  @UseInterceptors(FileInterceptor("audio"))
  @ApiConsumes("multipart/form-data")
  @ApiOperation({
    summary:
      "Upload audio file and convert to text with speaker diarization (Admin/Staff only)",
    description:
      "Upload an audio conversation file between staff and customer. The system will: 1) Convert to text with speaker diarization (distinguish speakers), 2) Identify which speaker is staff and which is customer, 3) Split into separate messages and save to database.",
  })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        audio: {
          type: "string",
          format: "binary",
          description: "File audio (wav, mp3, flac, etc.)",
        },
        conversationId: {
          type: "number",
          description: "Conversation ID",
          example: 1,
        },
        senderType: {
          type: "string",
          enum: [SenderType.Staff, SenderType.Customer],
          description: "Sender type",
          example: SenderType.Staff,
        },
        senderId: {
          type: "number",
          description: "Sender ID",
          example: 1,
        },
        languageCode: {
          type: "string",
          description: "Language code (default: vi)",
          example: "vi",
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description:
      "Audio has been processed, separated by speaker and messages have been created successfully.",
    schema: {
      type: "object",
      properties: {
        messages: {
          type: "array",
          description:
            "List of created messages (each message corresponds to a speech segment from a speaker)",
          items: {
            type: "object",
          },
        },
        transcription: {
          type: "string",
          description: "Full text from speech-to-text (not separated)",
        },
        totalMessages: {
          type: "number",
          description: "Total number of messages created",
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: "Invalid file or input." })
  @ApiResponse({ status: 404, description: "Conversation not found." })
  async uploadAudio(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: UploadAudioDto,
    @Request() req: { user: RequestUser },
  ) {
    if (!file) {
      throw new BadRequestException("Audio file is required");
    }

    // Validate file type
    const allowedMimeTypes = [
      "audio/wav",
      "audio/x-wav",
      "audio/mp3",
      "audio/mpeg",
      "audio/flac",
      "audio/ogg",
      "audio/webm",
      "audio/amr",
      "audio/amr-wb",
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed types: ${allowedMimeTypes.join(", ")}`,
      );
    }

    // Validate file size (max 25MB - limit của Google Speech-to-Text)
    const maxSize = 25 * 1024 * 1024; // 25MB
    if (file.size > maxSize) {
      throw new BadRequestException(
        `File size exceeds maximum limit of ${maxSize / 1024 / 1024}MB`,
      );
    }

    const storageDir = join(process.cwd(), "storage");
    if (!existsSync(storageDir)) {
      mkdirSync(storageDir, { recursive: true });
    }
    const safeName = `${Date.now()}-${basename(file.originalname || "audio")}`;
    const storedFilePath = join(storageDir, safeName);
    writeFileSync(storedFilePath, file.buffer);

    this.logger.log(`Stored uploaded audio at ${storedFilePath}`);

    // Validate senderId và senderType từ JWT token nếu cần
    // Staff chỉ có thể upload với senderType = Staff và senderId = user.id
    if (
      req.user?.type === "user" &&
      (req.user?.role === UserRole.Staff || req.user?.role === UserRole.Admin)
    ) {
      if (uploadDto.senderType === SenderType.Staff) {
        uploadDto.senderId = req.user.id;
      }
    }

    // Process audio với speaker diarization
    const result = await this.audioProcessingService.processAudio(
      file.buffer,
      file.mimetype,
      uploadDto.conversationId,
      uploadDto.senderId,
      uploadDto.senderType,
      uploadDto.languageCode || "vi",
    );

    return {
      messages: result.messages,
      transcription: result.transcription,
      totalMessages: result.messages.length,
    };
  }
}
