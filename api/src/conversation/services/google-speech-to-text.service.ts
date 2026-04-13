import { Injectable, Logger, BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ISpeechToTextService } from "../interfaces/speech-to-text.interface";
import {
  TranscriptionWithSpeakers,
  SpeakerSegment,
} from "../interfaces/speaker-segment.interface";
import {
  GoogleSpeechClient,
  SpeechRecognitionConfig,
  SpeechRecognitionResponse,
} from "../interfaces/google-speech.interface";

/**
 * Google Speech-to-Text Service Implementation
 * Uses Google Cloud Speech-to-Text API
 */
@Injectable()
export class GoogleSpeechToTextService implements ISpeechToTextService {
  private readonly logger = new Logger(GoogleSpeechToTextService.name);
  private readonly speechClient: GoogleSpeechClient | null;

  constructor(private readonly configService: ConfigService) {
    // Initialize Google Speech Client
    // Note: Need to install @google-cloud/speech and configure credentials
    try {
      const speech = require("@google-cloud/speech");
      this.speechClient = new speech.SpeechClient({
        keyFilename: this.configService.get<string>(
          "GOOGLE_APPLICATION_CREDENTIALS",
        ),
        projectId: this.configService.get<string>("GOOGLE_CLOUD_PROJECT_ID"),
      });
    } catch (error) {
      this.logger.warn(
        "Google Cloud Speech client not initialized. Please install @google-cloud/speech package.",
      );
    }
  }

  async transcribe(
    audioBuffer: Buffer,
    mimeType: string,
    languageCode: string = "vi",
    enableSpeakerDiarization: boolean = true,
    speakerCount: number = 2,
  ): Promise<TranscriptionWithSpeakers> {
    if (!this.speechClient) {
      throw new BadRequestException(
        "Google Speech-to-Text service is not configured. Please install @google-cloud/speech and configure credentials.",
      );
    }

    try {
      const config: SpeechRecognitionConfig = {
        encoding: this.getEncodingFromMimeType(mimeType),
        sampleRateHertz: 16000, // Can be configured from env
        languageCode: languageCode,
        alternativeLanguageCodes: ["en-US"], // Support English as alternative language
      };

      // Enable speaker diarization if requested
      if (enableSpeakerDiarization) {
        config.enableSpeakerDiarization = true;
        config.diarizationSpeakerCount = speakerCount;
        config.model = "latest_long"; // Best model for diarization
      }

      const audio = {
        content: audioBuffer.toString("base64"),
      };

      const request = {
        config: config,
        audio: audio,
      };

      const [response] = await this.speechClient.recognize(request);

      if (!response.results || response.results.length === 0) {
        throw new BadRequestException("No speech detected in audio file");
      }

      // Get full text
      const fullText = (response.results || [])
        .map((result) => result.alternatives?.[0]?.transcript || "")
        .filter((text) => text.length > 0)
        .join(" ");

      // Process speaker diarization if available
      const segments: SpeakerSegment[] = [];

      if (enableSpeakerDiarization && response.results) {
        for (const result of response.results) {
          if (result.alternatives && result.alternatives[0]) {
            const alternative = result.alternatives[0];
            const words = alternative.words || [];

            // Group words by speaker tag
            const speakerGroups: { [key: string]: typeof words } = {};
            for (const word of words) {
              const speakerTag = `Speaker ${word.speakerTag ?? 0}`;
              if (!speakerGroups[speakerTag]) {
                speakerGroups[speakerTag] = [];
              }
              speakerGroups[speakerTag].push(word);
            }

            // Create segments from speaker groups
            for (const [speakerTag, wordList] of Object.entries(
              speakerGroups,
            )) {
              if (wordList.length > 0) {
                const firstWord = wordList[0];
                const lastWord = wordList[wordList.length - 1];

                const startSeconds = firstWord.startTime?.seconds ?? 0;
                const startNanos = firstWord.startTime?.nanos ?? 0;
                const endSeconds = lastWord.endTime?.seconds ?? 0;
                const endNanos = lastWord.endTime?.nanos ?? 0;

                const segment: SpeakerSegment = {
                  speakerTag: speakerTag,
                  text: wordList
                    .map((w) => w.word ?? "")
                    .filter((w) => w.length > 0)
                    .join(" "),
                  startTime: startSeconds + startNanos / 1e9,
                  endTime: endSeconds + endNanos / 1e9,
                  confidence: alternative.confidence ?? 0,
                };

                segments.push(segment);
              }
            }
          }
        }

        // If no segments from words, create from results
        if (segments.length === 0) {
          // Fallback: create a single segment
          segments.push({
            speakerTag: "Speaker 0",
            text: fullText,
            startTime: 0,
            endTime: 0,
          });
        }
      } else {
        // If no diarization, create a single segment
        segments.push({
          speakerTag: "Speaker 0",
          text: fullText,
          startTime: 0,
          endTime: 0,
        });
      }

      // Sort segments by time
      segments.sort((a, b) => a.startTime - b.startTime);

      this.logger.log(
        `Successfully transcribed audio with ${segments.length} speaker segments`,
      );

      return {
        segments,
        fullText,
      };
    } catch (error) {
      this.logger.error(
        `Error transcribing audio: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Failed to transcribe audio: ${error.message}`,
      );
    }
  }

  /**
   * Convert MIME type to encoding format for Google Speech API
   */
  private getEncodingFromMimeType(mimeType: string): string {
    const mimeToEncoding: { [key: string]: string } = {
      "audio/wav": "LINEAR16",
      "audio/x-wav": "LINEAR16",
      "audio/mp3": "MP3",
      "audio/mpeg": "MP3",
      "audio/flac": "FLAC",
      "audio/ogg": "OGG_OPUS",
      "audio/webm": "WEBM_OPUS",
      "audio/amr": "AMR",
      "audio/amr-wb": "AMR_WB",
    };

    return mimeToEncoding[mimeType.toLowerCase()] || "LINEAR16";
  }
}
