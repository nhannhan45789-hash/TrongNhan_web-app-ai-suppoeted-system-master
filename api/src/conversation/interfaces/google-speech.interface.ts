/**
 * Google Cloud Speech Client interface
 * Partial type definition for Google Speech-to-Text client
 */
export interface GoogleSpeechClient {
  recognize: (request: {
    config: SpeechRecognitionConfig;
    audio: { content: string };
  }) => Promise<[SpeechRecognitionResponse]>;
}

export interface SpeechRecognitionConfig {
  encoding?: string;
  sampleRateHertz?: number;
  languageCode?: string;
  alternativeLanguageCodes?: string[];
  enableSpeakerDiarization?: boolean;
  diarizationSpeakerCount?: number;
  model?: string;
}

export interface SpeechRecognitionResponse {
  results?: Array<{
    alternatives?: Array<{
      transcript?: string;
      confidence?: number;
      words?: Array<{
        word?: string;
        startTime?: {
          seconds?: number;
          nanos?: number;
        };
        endTime?: {
          seconds?: number;
          nanos?: number;
        };
        speakerTag?: number;
      }>;
    }>;
  }>;
}
