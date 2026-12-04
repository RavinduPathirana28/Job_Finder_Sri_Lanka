/**
 * SkillBridge Lanka AI — Reusable Voice Input Hook (Task A & Task B)
 *
 * Primary method: Browser Web Speech API.
 * Privacy & Security Guarantees:
 * - Microphone access requested ONLY upon explicit user interaction (click).
 * - No audio files or raw voice data are ever saved, cached, or persisted to storage.
 * - Recognized text is fed directly to editable form state and is NEVER auto-submitted.
 * - Text input is permanently retained as a primary/fallback input method.
 * - External service disclaimer is explicitly exposed for user transparency.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types/api';

export type VoiceStatus = 'idle' | 'listening' | 'processing' | 'success' | 'error';

// Browser Web Speech API TypeScript definitions
interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    item(index: number): SpeechRecognitionResultLike;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternativeLike;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((this: SpeechRecognitionInstance, ev: Event) => void) | null;
  onend: ((this: SpeechRecognitionInstance, ev: Event) => void) | null;
  onerror: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionEventLike) => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

const LANGUAGE_SPEECH_TAGS: Record<Language, string> = {
  en: 'en-US',
  si: 'si-LK',
  ta: 'ta-LK',
};

export interface UseVoiceInputOptions {
  language?: Language;
  onTranscript?: (text: string) => void;
  continuous?: boolean;
}

export interface UseVoiceInputReturn {
  isSupported: boolean;
  status: VoiceStatus;
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  activeLanguageCode: string;
  disclaimer: string;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  resetVoiceState: () => void;
}

export const VOICE_EXTERNAL_SERVICE_DISCLAIMER =
  'Voice recognition uses your browser’s speech recognition service. Audio is processed ephemerally and is never stored on our servers.';

function getSpeechConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as WindowWithSpeech;
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function useVoiceInput(options: UseVoiceInputOptions = {}): UseVoiceInputReturn {
  const { language = 'en', onTranscript, continuous = false } = options;

  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const activeLangTag = LANGUAGE_SPEECH_TAGS[language] || 'en-US';

  // Check Web Speech API availability
  const SpeechConstructor = getSpeechConstructor();
  const isSupported = Boolean(SpeechConstructor);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup abort error
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const resetVoiceState = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setStatus('idle');
    setTranscript('');
    setInterimTranscript('');
    setError(null);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      setStatus('processing');
      try {
        recognitionRef.current.stop();
      } catch {
        recognitionRef.current = null;
        setStatus('idle');
      }
    }
  }, []);

  const startListening = useCallback(() => {
    setError(null);
    setInterimTranscript('');

    if (!isSupported || !SpeechConstructor) {
      setStatus('error');
      setError(
        'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari, or enter text manually.'
      );
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechConstructor();
      recognitionRef.current = recognition;

      recognition.continuous = continuous;
      recognition.interimResults = true;
      recognition.lang = activeLangTag;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setStatus('listening');
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript || '';
          if (result.isFinal) {
            finalChunk += text;
          } else {
            interimChunk += text;
          }
        }

        if (finalChunk) {
          setTranscript((prev) => {
            const next = prev ? `${prev} ${finalChunk.trim()}` : finalChunk.trim();
            if (onTranscriptRef.current) {
              onTranscriptRef.current(next);
            }
            return next;
          });
          setInterimTranscript('');
        } else {
          setInterimTranscript(interimChunk);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        let msg = 'Voice recognition error occurred.';
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          msg = 'Microphone permission was denied. Please allow microphone access in your browser settings.';
        } else if (event.error === 'no-speech') {
          msg = 'No speech detected. Please check your microphone and try speaking again.';
        } else if (event.error === 'language-not-supported') {
          msg = `Voice input in "${language.toUpperCase()}" is not supported by your current browser. Falling back to English or manual typing.`;
        } else if (event.error === 'network') {
          msg = 'Network error occurred while connecting to the browser speech service.';
        }
        setError(msg);
        setStatus('error');
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setStatus((prev) => (prev === 'listening' || prev === 'processing' ? 'success' : prev));
      };

      recognition.start();
    } catch (err) {
      recognitionRef.current = null;
      setStatus('error');
      setError(
        err instanceof Error ? err.message : 'Could not start speech recognition. Please enter text manually.'
      );
    }
  }, [isSupported, SpeechConstructor, continuous, activeLangTag, language]);

  const toggleListening = useCallback(() => {
    if (status === 'listening') {
      stopListening();
    } else {
      startListening();
    }
  }, [status, startListening, stopListening]);

  return {
    isSupported,
    status,
    isListening: status === 'listening',
    transcript,
    interimTranscript,
    error,
    activeLanguageCode: activeLangTag,
    disclaimer: VOICE_EXTERNAL_SERVICE_DISCLAIMER,
    startListening,
    stopListening,
    toggleListening,
    resetVoiceState,
  };
}
