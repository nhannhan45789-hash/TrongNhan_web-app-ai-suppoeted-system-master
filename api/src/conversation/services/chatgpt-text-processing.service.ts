import { Injectable, Logger, BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ITextProcessingService } from "../interfaces/text-processing.interface";
import { OpenAIClient } from "../interfaces/openai.interface";

/**
 * ChatGPT Text Processing Service Implementation
 * Uses OpenAI API to process and clean text
 */
@Injectable()
export class ChatGPTTextProcessingService implements ITextProcessingService {
  private readonly logger = new Logger(ChatGPTTextProcessingService.name);
  private readonly openai: OpenAIClient | null;

  constructor(private readonly configService: ConfigService) {
    // Initialize OpenAI client
    // Note: Need to install openai package and configure API key
    try {
      const OpenAI = require("openai");
      this.openai = new OpenAI({
        apiKey: this.configService.get<string>("OPENAI_API_KEY"),
      });
    } catch (error) {
      this.logger.warn(
        "OpenAI client not initialized. Please install openai package.",
      );
    }
  }

  async processText(rawText: string): Promise<string> {
    if (!this.openai) {
      // If OpenAI is not available, return basic cleaned text
      return this.basicTextCleaning(rawText);
    }

    try {
      const prompt = `You are a professional text processing system. Your task is to:
1. Clean and format the following text from audio transcription
2. Split sentences appropriately
3. Remove redundant and repeated words
4. Fix basic spelling errors if any
5. Preserve meaning and context

Text to process:
${rawText}

Return the processed text only, no explanations.`;

      const response = await this.openai.chat.completions.create({
        model:
          this.configService.get<string>("OPENAI_MODEL") || "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "You are a professional text processing system. Return processed text only, no explanations.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      const processedText =
        response.choices[0]?.message?.content?.trim() || rawText;

      this.logger.log(
        `Successfully processed text: ${processedText.substring(0, 100)}...`,
      );

      return processedText;
    } catch (error) {
      this.logger.error(
        `Error processing text with ChatGPT: ${error.message}`,
        error.stack,
      );
      // Fallback to basic cleaning if error occurs
      return this.basicTextCleaning(rawText);
    }
  }

  /**
   * Basic text cleaning when OpenAI is not available
   */
  private basicTextCleaning(text: string): string {
    return text
      .replace(/\s+/g, " ") // Remove extra whitespace
      .replace(/\s+([.,!?])/g, "$1") // Remove whitespace before punctuation
      .replace(/([.,!?])\s*/g, "$1 ") // Ensure whitespace after punctuation
      .trim();
  }
}
