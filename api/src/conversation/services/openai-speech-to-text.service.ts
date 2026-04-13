import { Injectable, Logger, BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ISpeechToTextService } from "../interfaces/speech-to-text.interface";
import {
  TranscriptionWithSpeakers,
  SpeakerSegment,
} from "../interfaces/speaker-segment.interface";
import OpenAI, { toFile } from "openai";

/**
 * OpenAI Speech-to-Text Service Implementation
 * Uses OpenAI Whisper API
 */
@Injectable()
export class OpenAISpeechToTextService implements ISpeechToTextService {
  private readonly logger = new Logger(OpenAISpeechToTextService.name);
  private readonly openai: OpenAI;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>("OPENAI_API_KEY");
    if (!apiKey) {
      this.logger.warn("OPENAI_API_KEY is not set in config");
    }
    this.openai = new OpenAI({ apiKey });
  }

  async transcribe(
    audioBuffer: Buffer,
    mimeType: string,
    languageCode: string = "en",
    enableSpeakerDiarization: boolean = false, // OpenAI API currently does not support diarization directly
    speakerCount: number = 2,
  ): Promise<TranscriptionWithSpeakers> {
    try {
      // OpenAI Whisper API expects audio file as a Readable stream or file buffer with extension hint
      // We simulate a file with buffer and filename with extension derived from mimeType

      // Map mimeType to file extension
      const mimeToExt: { [key: string]: string } = {
        "audio/wav": "wav",
        "audio/x-wav": "wav",
        "audio/mp3": "mp3",
        "audio/mpeg": "mp3",
        "audio/m4a": "m4a",
        "audio/flac": "flac",
        "audio/ogg": "ogg",
        "audio/webm": "webm",
      };

      const ext = mimeToExt[mimeType.toLowerCase()] || "mp3";

      // Because OpenAI API client for Node uses form-data, we create a blob-like object.

      // OpenAI Node SDK latest may support file as Blob or Buffer with filename
      // We use Buffer with filename in the request

      // Call OpenAI createTranscription API

      const file = await toFile(audioBuffer, `audio.${ext}`, {
        type: mimeType,
      });

      console.log("file = ", file);

      const transcription = await this.openai.audio.transcriptions.create({
        file,
        model: "gpt-4o-mini-transcribe",
        language: languageCode,
      });

      if (!transcription || !transcription.text) {
        throw new BadRequestException("No transcription returned from OpenAI");
      }

      // Speaker diarization is not supported by OpenAI Whisper API via API
      // So we return single segment with whole text

      const segments: SpeakerSegment[] = [
        {
          speakerTag: "Speaker 0",
          text: transcription.text.trim(),
          startTime: 0,
          endTime: 0,
          confidence: 1,
        },
      ];

      this.logger.log(
        `Successfully transcribed audio with OpenAI Whisper service: ${segments.length} segments`,
      );

      return {
        fullText: transcription.text.trim(),
        segments,
      };
    } catch (error: any) {
      this.logger.error(
        `Error transcribing audio with OpenAI Whisper: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Failed to transcribe audio: ${error.message}`,
      );
    }
  }
}
