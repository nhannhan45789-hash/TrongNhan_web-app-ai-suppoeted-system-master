# Conversation Module - Audio Upload Feature with Speaker Diarization

This module provides functionality to upload audio conversations between staff and customers, automatically:

1. Convert audio to text with **Speaker Diarization** (distinguish speakers)
2. Identify which speaker is staff and which is customer
3. Split into separate messages and save to database

## Architecture

The module is designed using **Strategy Pattern** and **Factory Pattern** to easily switch providers without changing much code:

### 1. Speech-to-Text Service

- **Interface**: `ISpeechToTextService`
- **Implementation**:
  - `GoogleSpeechToTextService` - Uses Google Cloud Speech-to-Text API
  - Can easily add other providers (Azure, AWS, etc.)

### 2. Text Processing Service

- **Interface**: `ITextProcessingService`
- **Implementation**:
  - `ChatGPTTextProcessingService` - Uses OpenAI API to process and clean text
  - Can easily add other providers (Claude, etc.)

### 3. Speaker Identification Service

- **Service**: `SpeakerIdentificationService`
- Uses ChatGPT to analyze content and identify which speaker is staff and which is customer
- Based on: content of speech, addressing style, technical knowledge

### 4. Audio Processing Service

- **Main Service**: `AudioProcessingService`
- Orchestrates the entire process:
  - upload -> speech-to-text with diarization -> identify speakers -> text processing -> save multiple messages to DB
- Uses Factory pattern to select provider based on config

## Configuration

Add the following environment variables to `.env` file:

```env
# Google Cloud Speech-to-Text
GOOGLE_APPLICATION_CREDENTIALS=/path/to/google-credentials.json
GOOGLE_CLOUD_PROJECT_ID=your-project-id

# OpenAI (ChatGPT)
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-3.5-turbo

# Provider Selection (optional, defaults shown)
SPEECH_TO_TEXT_PROVIDER=google
TEXT_PROCESSING_PROVIDER=chatgpt
```

## API Endpoint

### POST `/api/conversations/upload-audio`

Upload an audio conversation file and automatically split into multiple messages by speaker.

**Headers:**

- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Body (form-data):**

- `audio` (file): Audio conversation file (wav, mp3, flac, ogg, webm, amr)
- `conversationId` (number): Conversation ID (must have both `customerId` and `staffId`)
- `senderType` (enum): `Staff` or `Customer` (only for validation, doesn't affect result)
- `senderId` (number): Sender ID (only for validation)
- `languageCode` (string, optional): Language code (default: `vi`)

**Response:**

```json
{
  "messages": [
    {
      "id": 1,
      "conversationId": 1,
      "content": "Hello, how can I help you?",
      "senderType": "Staff",
      "senderId": 1,
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    {
      "id": 2,
      "conversationId": 1,
      "content": "My computer won't start",
      "senderType": "Customer",
      "senderId": 2,
      "createdAt": "2024-01-01T00:00:05.000Z"
    }
  ],
  "transcription": "Hello, how can I help you? My computer won't start...",
  "speakerSegments": [
    {
      "speakerTag": "Speaker 0",
      "text": "Hello, how can I help you?",
      "startTime": 0.5,
      "endTime": 3.2,
      "identifiedAs": {
        "senderType": "Staff",
        "senderId": 1,
        "confidence": 0.95
      }
    },
    {
      "speakerTag": "Speaker 1",
      "text": "My computer won't start",
      "startTime": 4.0,
      "endTime": 7.5,
      "identifiedAs": {
        "senderType": "Customer",
        "senderId": 2,
        "confidence": 0.92
      }
    }
  ],
  "totalMessages": 2
}
```

**Example usage with cURL:**

```bash
curl -X POST http://localhost:3000/api/conversations/upload-audio \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "audio=@/path/to/audio.wav" \
  -F "conversationId=1" \
  -F "senderType=Staff" \
  -F "senderId=1" \
  -F "languageCode=vi"
```

## Installation

```bash
npm install @google-cloud/speech openai multer
npm install --save-dev @types/multer
```

## Adding New Providers

### Adding a new Speech-to-Text Provider:

1. Create a new implementation implementing `ISpeechToTextService`:

```typescript
// services/azure-speech-to-text.service.ts
import { TranscriptionWithSpeakers } from "../interfaces/speaker-segment.interface";

@Injectable()
export class AzureSpeechToTextService implements ISpeechToTextService {
  async transcribe(
    audioBuffer: Buffer,
    mimeType: string,
    languageCode?: string,
    enableSpeakerDiarization?: boolean,
    speakerCount?: number,
  ): Promise<TranscriptionWithSpeakers> {
    // Implementation with speaker diarization
  }
}
```

2. Add to `ConversationModule` providers
3. Update factory method in `AudioProcessingService.getSpeechToTextService()`

### Adding a new Text Processing Provider:

1. Create a new implementation implementing `ITextProcessingService`:

```typescript
// services/claude-text-processing.service.ts
@Injectable()
export class ClaudeTextProcessingService implements ITextProcessingService {
  async processText(rawText: string): Promise<string> {
    // Implementation
  }
}
```

2. Add to `ConversationModule` providers
3. Update factory method in `AudioProcessingService.getTextProcessingService()`

## Notes

- **Maximum file size**: 25MB (Google Speech-to-Text limit)
- **Supported audio formats**: wav, mp3, flac, ogg, webm, amr
- **Speaker Diarization**: Automatically enabled when uploading audio, supports up to 2 speakers (staff + customer)
- **Speaker Identification**:
  - Uses ChatGPT to analyze and identify speakers
  - If OpenAI API key is not available, falls back to simple allocation (Speaker 0 = Staff, Speaker 1 = Customer)
- **Conversation Requirements**: Conversation must have both `customerId` and `staffId` to correctly identify speakers
- **Text Processing**: If OpenAI API key is not available, service falls back to basic text cleaning
- **Google Credentials**: If Google credentials are not available, will throw error when calling API

## Processing Flow

1. **Upload Audio** → Validate file type and size
2. **Speech-to-Text with Diarization** → Convert audio to text and distinguish speakers
3. **Speaker Identification** → Identify which speaker is Staff and which is Customer
4. **Text Processing** → Clean and format text for each segment
5. **Save Messages** → Create multiple separate messages in database, each message corresponds to a speech segment from a speaker
