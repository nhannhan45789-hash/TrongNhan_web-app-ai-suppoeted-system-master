import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConversationService } from "./conversation.service";
import { ConversationController } from "./conversation.controller";
import { Conversation } from "./conversation.entity";
import { Customer } from "../customer/customer.entity";
import { User } from "../user/user.entity";
import { Message } from "../message/message.entity";
import { AudioProcessingService } from "./services/audio-processing.service";
import { GoogleSpeechToTextService } from "./services/google-speech-to-text.service";
import { OpenAISpeechToTextService } from "./services/openai-speech-to-text.service";
import { ChatGPTTextProcessingService } from "./services/chatgpt-text-processing.service";
import { SpeakerIdentificationService } from "./services/speaker-identification.service";

@Module({
  imports: [TypeOrmModule.forFeature([Conversation, Customer, User, Message])],
  controllers: [ConversationController],
  providers: [
    ConversationService,
    AudioProcessingService,
    GoogleSpeechToTextService,
    OpenAISpeechToTextService,
    ChatGPTTextProcessingService,
    SpeakerIdentificationService,
  ],
  exports: [ConversationService, AudioProcessingService],
})
export class ConversationModule {}
