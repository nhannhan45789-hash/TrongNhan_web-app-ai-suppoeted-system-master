import {
  Injectable,
  Logger,
  InternalServerErrorException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import OpenAI from "openai";
import { SpeakerSegment } from "../interfaces/speaker-segment.interface";
import { SenderType } from "../../constants/message.constant";

/**
 * Interface for speaker identification result
 */
export interface IdentifiedSpeaker {
  speakerTag: string;
  senderType: SenderType;
  senderId: number;
  confidence: number;
}

interface SpeakerRole {
  speakerTag: string;
  role: "Staff" | "Customer";
}

export interface MessageResult {
  speakerTag: string;
  text: string;
}

interface OpenAIResponse {
  speakers?: SpeakerRole[];
  messages?: MessageResult[];
  summary: string;
}

@Injectable()
export class SpeakerIdentificationService {
  private readonly logger = new Logger(SpeakerIdentificationService.name);
  private readonly openai: OpenAI;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>("OPENAI_API_KEY");

    if (!apiKey) {
      throw new InternalServerErrorException(
        "OPENAI_API_KEY is not configured",
      );
    }

    this.openai = new OpenAI({
      apiKey,
    });
  }

  /**
   * Identify which speaker is staff and which is customer
   */
  async identifySpeakers(
    segments: SpeakerSegment[],
  ): Promise<{ messages: MessageResult[] | []; summary: string }> {
    try {
      const conversationText = segments
        .map((s) => `${s.speakerTag}: ${s.text}`)
        .join("\n");

      const prompt = `You are a conversation analysis system for technical support between computer repair technicians and customers.

Your tasks:
1. Identify which speaker is the technician (Staff) and which is the customer.
2. Split the conversation into individual utterances.
3. Assign each utterance to the correct speaker.
4. Use Vietnamese to summary content for that conversation, about 30 words.

Conversation:
${conversationText}

Return JSON with format:

{
  "speakers": [
    { "speakerTag": "Speaker 0", "role": "Staff" },
    { "speakerTag": "Speaker 1", "role": "Customer" }
  ],
  "messages": [
    { "speakerTag": "Speaker 0", "text": "Laptop của anh chị đang gặp vấn đề gì vậy ạ?" },
    { "speakerTag": "Speaker 1", "text": "Máy của tôi dạo này chạy rất chậm..." }
  ],
  "summary": ""
}

Return JSON only.`;

      const response = await this.openai.chat.completions.create({
        model: this.configService.get<string>("OPENAI_MODEL") || "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content:
              "You are a conversation analysis system. Return accurate JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
        max_tokens: 1000,
        response_format: { type: "json_object" },
      });

      const resultText = response.choices?.[0]?.message?.content?.trim();

      if (!resultText) {
        this.logger.warn("OpenAI returned empty response");
        return { messages: [], summary: "" };
      }

      const parsed = JSON.parse(resultText) as unknown as OpenAIResponse;
      const messages = parsed.messages ?? [];
      const summary = parsed.summary ?? "";

      this.logger.log(
        `Successfully identified ${messages.length} conversation messages`,
      );

      return { messages, summary };
    } catch (error: unknown) {
      const err = error as Error;

      this.logger.error(
        `Error identifying speakers: ${err.message}`,
        err.stack,
      );

      return { messages: [], summary: "" };
    }
  }
}
