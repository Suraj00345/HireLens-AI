import { useState } from "react";
import { Mic, MicOff, RotateCcw, Send, Volume2, Loader2 } from "lucide-react";
import api from "../services/api";
import {
  useSpeechRecognition,
  type SpeechLanguage,
} from "../hooks/useSpeechRecognition";

interface Evaluation {
  score?: number;
  rating?: string;
  feedback?: string;
  strengths?: string[];
  improvements?: string[];
  idealAnswer?: string;
}

interface VoiceAnswerProps {
  questionId: string;
  questionText: string;
  initialAnswer?: string;
  onEvaluation: (answer: string, evaluation: Evaluation) => void;
}

export default function VoiceAnswer({
  questionId,
  questionText,
  onEvaluation,
}: VoiceAnswerProps) {
  const [language, setLanguage] = useState<SpeechLanguage>("en-IN");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);

  const {
    transcript,
    setTranscript,
    interimTranscript,
    isListening,
    isSupported,
    error,
    startListening,
    stopListening,
    clearTranscript,
  } = useSpeechRecognition();

  const handleStart = () => {
    setEvaluation(null);
    setSubmitError("");

    if (!window.isSecureContext) {
      setSubmitError(
        "Microphone requires HTTPS or localhost. Open the secure website and try again.",
      );
      return;
    }

    startListening(language);
  };

  const handleSubmit = async () => {
    const answer = transcript.trim();

    if (!answer) {
      setSubmitError("Please speak or type your answer first.");
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      if (isListening) stopListening();

      const { data } = await api.post(
        `/interview/question/${questionId}/answer`,
        { answer },
      );

      const result = data.evaluation || data.result || data.data || data;

      setEvaluation(result);
      onEvaluation(answer, result);
    } catch (err: any) {
      setSubmitError(
        err.response?.data?.message || "Could not evaluate your answer.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    stopListening();
    clearTranscript();
    setEvaluation(null);
    setSubmitError("");
  };

  const speakQuestion = () => {
    if (!("speechSynthesis" in window)) {
      setSubmitError("Text-to-speech is not supported.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(questionText);
    utterance.lang = language;
    utterance.rate = 0.9;

    window.speechSynthesis.speak(utterance);
  };

  const displayTranscript =
    transcript + (interimTranscript ? ` ${interimTranscript}` : "");

  return (
    <div className="mt-5 space-y-4 rounded-xl border border-border bg-cream/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-forest">Voice Answer</h3>
          <p className="mt-1 text-xs text-brown">
            Speak your answer and get AI feedback.
          </p>
        </div>

        <button
          type="button"
          onClick={speakQuestion}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-brown"
        >
          <Volume2 size={15} />
          Read question
        </button>
      </div>

      {/* Language */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-brown">
          Answer language
        </label>

        <select
          value={language}
          disabled={isListening}
          onChange={(e) => setLanguage(e.target.value as SpeechLanguage)}
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-forest"
        >
          <option value="en-IN">English</option>
          <option value="hi-IN">Hindi</option>
          <option value="bn-IN">Bengali</option>
        </select>
      </div>

      {/* Microphone */}
      <div className="flex flex-col items-center gap-3 rounded-xl bg-white p-5">
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-full ${
            isListening
              ? "animate-pulse bg-red-100 text-red-600"
              : "bg-[#E8EFE8] text-forest"
          }`}
        >
          {isListening ? <Mic size={28} /> : <MicOff size={28} />}
        </div>

        <p className="text-sm font-medium text-forest">
          {isListening ? "Listening... Speak now" : "Ready to record"}
        </p>

        {isSupported ? (
          <button
            type="button"
            onClick={isListening ? stopListening : handleStart}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white ${
              isListening
                ? "bg-red-600 hover:bg-red-700"
                : "bg-forest hover:bg-forest/90"
            }`}
          >
            {isListening ? (
              <>
                <MicOff size={16} />
                Stop recording
              </>
            ) : (
              <>
                <Mic size={16} />
                Start speaking
              </>
            )}
          </button>
        ) : (
          <p className="text-center text-xs text-red-600">
            Speech recognition is unavailable in this browser. You can still
            type your answer below.
          </p>
        )}
      </div>

      {/* Errors */}
      {(error || submitError) && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error || submitError}
        </p>
      )}

      {/* Transcript */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-semibold text-forest">
            Answer transcript
          </label>

          <span className="text-xs text-brown">Editable</span>
        </div>

        <textarea
          value={displayTranscript}
          disabled={isListening}
          onChange={(e) => setTranscript(e.target.value)}
          rows={5}
          placeholder="Your spoken answer will appear here..."
          className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-forest disabled:opacity-70"
        />

        <p className="mt-1 text-right text-xs text-brown">
          {displayTranscript.trim().split(/\s+/).filter(Boolean).length} words
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting || isListening || !transcript.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Evaluating...
            </>
          ) : (
            <>
              <Send size={15} />
              Evaluate voice answer
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-brown"
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      {/* Voice evaluation */}
      {evaluation && (
        <div className="space-y-3 rounded-xl bg-[#E8EFE8] p-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-forest">
              Voice Answer Evaluation
            </h4>

            <span className="font-display text-2xl font-semibold text-forest">
              {evaluation.score ?? "—"}/100
            </span>
          </div>

          {evaluation.rating && (
            <p className="text-sm font-semibold text-forest">
              {evaluation.rating}
            </p>
          )}

          {evaluation.feedback && (
            <p className="text-sm leading-6 text-forest">
              {evaluation.feedback}
            </p>
          )}

          {evaluation.strengths?.map((item, index) => (
            <p key={index} className="text-sm text-forest">
              ✓ {item}
            </p>
          ))}

          {evaluation.improvements?.map((item, index) => (
            <p key={index} className="text-sm text-brown">
              ↗ {item}
            </p>
          ))}

          {evaluation.idealAnswer && (
            <div className="border-t border-forest/15 pt-3">
              <p className="mb-2 text-xs font-bold uppercase text-forest">
                A stronger answer
              </p>
              <p className="whitespace-pre-wrap text-sm leading-6 text-forest">
                {evaluation.idealAnswer}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
