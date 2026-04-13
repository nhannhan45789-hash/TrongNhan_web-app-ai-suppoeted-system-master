/**
 * Interface for a speech segment from a speaker
 */
export interface SpeakerSegment {
  /**
   * Speaker tag (Speaker 0, Speaker 1, etc.)
   */
  speakerTag: string;

  /**
   * Text content of this segment
   */
  text: string;

  /**
   * Start time (seconds)
   */
  startTime: number;

  /**
   * End time (seconds)
   */
  endTime: number;

  /**
   * Confidence score (0-1)
   */
  confidence?: number;
}

/**
 * Transcription result with speaker diarization
 */
export interface TranscriptionWithSpeakers {
  /**
   * Speech segments separated by speaker
   */
  segments: SpeakerSegment[];

  /**
   * Full text (not separated)
   */
  fullText: string;
}
