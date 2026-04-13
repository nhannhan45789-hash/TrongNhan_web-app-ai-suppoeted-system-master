import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ConfigService } from "@nestjs/config";
import { Conversation } from "../conversation.entity";
import { Message } from "../../message/message.entity";
import { ISpeechToTextService } from "../interfaces/speech-to-text.interface";
import { ITextProcessingService } from "../interfaces/text-processing.interface";
import { GoogleSpeechToTextService } from "./google-speech-to-text.service";
import { ChatGPTTextProcessingService } from "./chatgpt-text-processing.service";
import { SpeakerIdentificationService } from "./speaker-identification.service";
import { SenderType } from "../../constants/message.constant";
import { OpenAISpeechToTextService } from "./openai-speech-to-text.service";

/**
 * Audio Processing Service
 * Orchestrates audio processing: upload -> speech-to-text -> text processing -> save to DB
 */
@Injectable()
export class AudioProcessingService {
  private readonly logger = new Logger(AudioProcessingService.name);
  private readonly speechToTextService: ISpeechToTextService;
  private readonly textProcessingService: ITextProcessingService;

  constructor(
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    private readonly configService: ConfigService,
    private readonly googleSpeechService: GoogleSpeechToTextService,
    private readonly chatgptTextService: ChatGPTTextProcessingService,
    private readonly speakerIdentificationService: SpeakerIdentificationService,
    private readonly openaiSpeechService: OpenAISpeechToTextService,
  ) {
    // Can switch service based on config
    const speechProvider = this.configService.get<string>(
      "SPEECH_TO_TEXT_PROVIDER",
      "openai",
    );
    const textProvider = this.configService.get<string>(
      "TEXT_PROCESSING_PROVIDER",
      "chatgpt",
    );

    // Factory pattern to select service
    this.speechToTextService = this.getSpeechToTextService(speechProvider);
    this.textProcessingService = this.getTextProcessingService(textProvider);

    this.logger.log(
      `Audio Processing Service initialized with Speech Provider: ${speechProvider}, Text Provider: ${textProvider}`,
    );
  }

  /**
   * Process audio file: transcribe with speaker diarization -> identify speakers -> process text -> save multiple messages
   */
  async processAudio(
    audioBuffer: Buffer,
    mimeType: string,
    conversationId: number,
    senderId: number,
    senderType: SenderType,
    languageCode?: string,
  ) {
    try {
      // Step 1: Verify conversation exists and get information
      const conversation = await this.conversationRepository.findOne({
        where: { id: conversationId },
        relations: ["customer", "staff"],
      });

      if (!conversation) {
        throw new NotFoundException(
          `Conversation with ID ${conversationId} not found`,
        );
      }

      const staffId = conversation.staffId || senderId;
      const customerId = conversation.customerId;

      // Step 2: Speech-to-Text with speaker diarization
      this.logger.log(
        "Starting speech-to-text conversion with speaker diarization...",
      );
      const transcriptionResult = await this.speechToTextService.transcribe(
        audioBuffer,
        mimeType,
        languageCode,
        true, // enableSpeakerDiarization
        2, // speakerCount (staff + customer)
      );

      if (
        !transcriptionResult.segments ||
        transcriptionResult.segments.length === 0
      ) {
        throw new BadRequestException(
          "No speech segments detected in audio file",
        );
      }

      // Step 3: Identify messages which speaker is staff and which is customer
      this.logger.log("Messages (Staff vs Customer)...");
      const { messages, summary = "" } =
        await this.speakerIdentificationService.identifySpeakers(
          transcriptionResult.segments,
        );

      if (summary) {
        await this.conversationRepository.save({ ...conversation, summary });
      }

      if (!messages || messages.length === 0) {
        throw new BadRequestException(
          "No messages were created from audio segments",
        );
      }

      // Step 4: Process text for each segment and create messages
      this.logger.log("Processing text segments and creating messages...");

      for (const message of messages) {
        console.log("====================", message);
        const isStaff = message?.speakerTag === "Speaker 0";
        // Create message
        const newMessage = this.messageRepository.create({
          conversationId,
          content: message?.text || "",
          senderId: isStaff ? staffId : customerId,
          senderType: isStaff ? SenderType.Staff : SenderType.Customer,
        });

        const savedMessage = await this.messageRepository.save(newMessage);

        this.logger.log(
          `Created message ${savedMessage.id} for ${isStaff ? SenderType.Staff : SenderType.Customer}`,
        );
      }

      this.logger.log(
        `Successfully processed audio and created ${messages.length} messages`,
      );

      return {
        messages,
        transcription: transcriptionResult.fullText,
      };
    } catch (error: unknown) {
      const err = error as Error;

      this.logger.error(`Error processing audio: ${err.message}`, err.stack);
      throw error;
    }
  }

  /**
   * Factory method to get Speech-to-Text service
   * Easy to add new providers without changing much code
   */
  private getSpeechToTextService(provider: string): ISpeechToTextService {
    switch (provider.toLowerCase()) {
      case "google":
        return this.googleSpeechService;
      case "openai":
        return this.openaiSpeechService;
      // Can add other providers here
      // case 'azure':
      //   return this.azureSpeechService;
      // case 'aws':
      //   return this.awsSpeechService;
      default:
        this.logger.warn(
          `Unknown speech provider: ${provider}, falling back to Google`,
        );
        return this.googleSpeechService;
    }
  }

  /**
   * Factory method to get Text Processing service
   * Easy to add new providers without changing much code
   */
  private getTextProcessingService(provider: string): ITextProcessingService {
    switch (provider.toLowerCase()) {
      case "chatgpt":
      case "openai":
        return this.chatgptTextService;
      // Can add other providers here
      // case 'claude':
      //   return this.claudeTextService;
      default:
        this.logger.warn(
          `Unknown text processing provider: ${provider}, falling back to ChatGPT`,
        );
        return this.chatgptTextService;
    }
  }
}
