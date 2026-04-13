/**
 * Interface for Text Processing Service
 * Allows easy provider switching without changing much code
 */
export interface ITextProcessingService {
  /**
   * Process and clean text from transcription
   * May include: sentence splitting, formatting, noise removal, etc.
   * @param rawText Raw text from speech-to-text
   * @returns Promise<string> Processed text
   */
  processText(rawText: string): Promise<string>;
}
