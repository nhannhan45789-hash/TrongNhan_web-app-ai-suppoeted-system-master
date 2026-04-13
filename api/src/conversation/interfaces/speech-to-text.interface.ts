import { TranscriptionWithSpeakers } from "./speaker-segment.interface";

/**
 * Interface for Speech-to-Text Service
 * Allows easy provider switching without changing much code
 */
export interface ISpeechToTextService {
  /**
   * Convert audio buffer to text with speaker diarization
   * @param audioBuffer Audio file buffer
   * @param mimeType Audio MIME type (e.g., 'audio/wav', 'audio/mp3')
   * @param languageCode Language code (e.g., 'vi', 'en-US')
   * @param enableSpeakerDiarization Enable speaker diarization to distinguish speakers
   * @param speakerCount Number of speakers (default: 2 for 2-person conversation)
   * @returns Promise<TranscriptionWithSpeakers> Text converted from audio with speaker information
   */
  transcribe(
    audioBuffer: Buffer,
    mimeType: string,
    languageCode?: string,
    enableSpeakerDiarization?: boolean,
    speakerCount?: number,
  ): Promise<TranscriptionWithSpeakers>;
}
