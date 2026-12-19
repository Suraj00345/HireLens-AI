import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResult[];
}

interface SpeechRecognitionErrorEvent {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export type SpeechLanguage = "en-IN" | "hi-IN" | "bn-IN";

const getSpeechErrorMessage = (error: string): string => {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone or speech recognition permission denied. Allow microphone access in your browser settings.";

    case "audio-capture":
      return "No microphone was detected. Connect or enable a microphone and try again.";

    case "network":
      return "Speech recognition network error. Check your internet connection and try again.";

    case "no-speech":
      return "No speech detected. Please speak clearly and try again.";

    case "language-not-supported":
      return "This language is not supported by the browser's speech recognition service.";

    case "aborted":
      return "Recording was interrupted. Please try again.";

    default:
      return `Speech recognition failed (${error}). Please try again.`;
  }
};

export const useSpeechRecognition = () => {
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(
    () =>
      typeof window !== "undefined" &&
      !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  );
  const [error, setError] = useState("");

  const startListening = useCallback((language: SpeechLanguage) => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      setError(
        "Speech recognition is not supported in this browser. Try Chrome or Edge.",
      );
      return;
    }

    // Stop the previous instance without allowing its callbacks
    // to interfere with the new recognition session.
    const previous = recognitionRef.current;

    if (previous) {
      previous.onstart = null;
      previous.onresult = null;
      previous.onerror = null;
      previous.onend = null;
      previous.abort();
      recognitionRef.current = null;
    }

    try {
      const recognition = new SpeechRecognition();

      recognition.lang = language;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        if (recognitionRef.current === recognition) {
          setIsListening(true);
          setError("");
        }
      };

      recognition.onresult = (event) => {
        if (recognitionRef.current !== recognition) return;

        let finalText = "";
        let interimText = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const spokenText = result[0]?.transcript ?? "";

          if (result.isFinal) {
            finalText += spokenText + " ";
          } else {
            interimText += spokenText;
          }
        }

        if (finalText.trim()) {
          setTranscript((previous) => `${previous} ${finalText.trim()}`.trim());
        }

        setInterimTranscript(interimText);
      };

      recognition.onerror = (event) => {
        if (recognitionRef.current !== recognition) return;

        // "aborted" can happen when the user intentionally stops
        // or when an old recognition session is cancelled.
        if (event.error !== "aborted") {
          setError(getSpeechErrorMessage(event.error));
        }

        setIsListening(false);
        setInterimTranscript("");
      };

      recognition.onend = () => {
        if (recognitionRef.current !== recognition) return;

        setIsListening(false);
        setInterimTranscript("");
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;

      setError("");
      setInterimTranscript("");
      setIsListening(false);

      recognition.start();
    } catch (err) {
      recognitionRef.current = null;
      setIsListening(false);

      const message =
        err instanceof Error ? err.message : "Unknown browser error";

      setError(`Could not start microphone: ${message}`);
    }
  }, []);

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;

    if (!recognition) {
      setIsListening(false);
      return;
    }

    try {
      recognition.stop();
    } catch {
      recognition.abort();
      recognitionRef.current = null;
      setIsListening(false);
    }
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
    setError("");
  }, []);

  useEffect(() => {
    return () => {
      const recognition = recognitionRef.current;

      if (recognition) {
        recognition.onstart = null;
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognition.abort();
        recognitionRef.current = null;
      }
    };
  }, []);

  return {
    transcript,
    setTranscript,
    interimTranscript,
    isListening,
    isSupported,
    error,
    startListening,
    stopListening,
    clearTranscript,
  };
};
