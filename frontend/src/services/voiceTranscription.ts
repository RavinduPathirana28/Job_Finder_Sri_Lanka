/**
 * SkillBridge Lanka AI — Voice Transcription Service Interface (Task B)
 *
 * Security Architecture:
 * - Groq API key must NEVER exist in frontend code or client requests.
 * - Browser Web Speech API remains the primary zero-dependency client solution.
 * - This service provides an extensible interface ready to connect to a secure
 *   backend-proxied transcription endpoint (POST /api/audio/transcribe) once approved by Member 2.
 * - Audio recorded via MediaRecorder is strictly ephemeral (in-memory Blob only),
 *   never stored in localStorage, sessionStorage, IndexedDB, or cookies.
 */

export type VoiceLanguage = 'en' | 'si' | 'ta';

export interface TranscriptionResult {
  text: string;
  language: VoiceLanguage;
  confidence?: number;
  durationSeconds?: number;
}

export interface VoiceTranscriptionProvider {
  id: string;
  name: string;
  isAvailable: () => boolean;
  transcribeAudio?: (audioBlob: Blob, language: VoiceLanguage) => Promise<TranscriptionResult>;
}

/**
 * Backend Proxy Whisper Provider Configuration (Pending Member 2 Approval)
 *
 * Requirements reported to Member 2:
 * 1. Backend endpoint: POST /api/audio/transcribe
 * 2. Receives multipart/form-data with `audio` file and `language` ('en' | 'si' | 'ta')
 * 3. Server securely calls Groq API using GROQ_API_KEY from backend environment
 * 4. Model: whisper-large-v3 (or whisper-large-v3-turbo)
 * 5. Returns: { text: string, language: string, duration_seconds: number }
 */
export const BACKEND_WHISPER_ENDPOINT = '/api/audio/transcribe';

/**
 * In-memory ephemeral MediaRecorder helper for backend audio streaming.
 * Requests microphone access ONLY after user click; does not persist audio.
 */
export class EphemeralAudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;

  async start(): Promise<void> {
    this.audioChunks = [];
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Microphone access is not supported by your browser.');
    }

    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.mediaRecorder = new MediaRecorder(this.stream);

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.audioChunks.push(event.data);
      }
    };

    this.mediaRecorder.start();
  }

  async stop(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('MediaRecorder not active.'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, {
          type: this.mediaRecorder?.mimeType || 'audio/webm',
        });
        // Release hardware mic track immediately
        if (this.stream) {
          this.stream.getTracks().forEach((track) => track.stop());
          this.stream = null;
        }
        this.audioChunks = [];
        resolve(audioBlob);
      };

      this.mediaRecorder.stop();
    });
  }

  cancel(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore error on cancel
      }
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    this.audioChunks = [];
  }
}
