import { useState } from "react";
import { Sparkles, Send, ChevronDown, ChevronUp } from "lucide-react";

import api from "../services/api";
import VoiceAnswer from "../components/VoiceAnswer";

type Evaluation = {
  score?: number;
  rating?: string;
  feedback?: string;
  strengths?: string[];
  improvements?: string[];
  idealAnswer?: string;
};

type Question = {
  _id: string;
  question: string;
  suggestedAnswer: string;
  difficulty: "Easy" | "Medium" | "Hard";
  userAnswer?: string;
  evaluation?: Evaluation;
};

export default function InterviewPreparation() {
  const [analysisId, setAnalysisId] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Generate interview questions
  const loadQuestions = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setQuestions([]);
    setAnswers({});
    setExpanded(null);

    if (!analysisId.trim()) {
      setError("Enter an analysis ID.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post(
        `/interview/${analysisId.trim()}/generate`,
      );

      setQuestions(data.questions || data.data || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Could not generate interview questions.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle manual answer changes
  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((old) => ({
      ...old,
      [questionId]: answer,
    }));
  };

  // Handle voice answer evaluation
  const handleVoiceEvaluation = (
    questionId: string,
    answer: string,
    evaluation: Evaluation,
  ) => {
    // Update question evaluation
    setQuestions((old) =>
      old.map((item) =>
        item._id === questionId
          ? {
              ...item,
              userAnswer: answer,
              evaluation,
            }
          : item,
      ),
    );

    // Keep manual answer textarea synchronized
    setAnswers((old) => ({
      ...old,
      [questionId]: answer,
    }));

    setError("");
  };

  // Submit manual answer
  const submitAnswer = async (q: Question) => {
    const answer = (answers[q._id] ?? q.userAnswer ?? "").trim();

    if (!answer) {
      setError("Write your answer before submitting.");
      return;
    }

    try {
      setBusy(q._id);
      setError("");

      const { data } = await api.post(`/interview/question/${q._id}/answer`, {
        answer,
      });

      const evaluation: Evaluation =
        data.evaluation || data.result || data.data || data;

      setQuestions((old) =>
        old.map((item) =>
          item._id === q._id
            ? {
                ...item,
                userAnswer: answer,
                evaluation,
              }
            : item,
        ),
      );

      setAnswers((old) => ({
        ...old,
        [q._id]: answer,
      }));

      setExpanded(q._id);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Could not evaluate your answer.",
      );
    } finally {
      setBusy(null);
    }
  };

  // Toggle suggested answer
  const toggleSuggestedAnswer = (questionId: string) => {
    setExpanded((old) => (old === questionId ? null : questionId));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      {/* Page Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-brown">
          Practice room
        </p>

        <h1 className="mt-2 font-display text-3xl font-semibold text-forest md:text-4xl">
          Interview preparation
        </h1>

        <p className="mt-2 text-sm text-brown">
          Generate questions based on your resume and target role, practice
          using text or voice, and get AI feedback.
        </p>
      </div>

      {/* Resume Analysis Form */}
      <form
        onSubmit={loadQuestions}
        className="rounded-2xl border border-border bg-surface p-5"
      >
        <label className="mb-2 block text-sm font-semibold text-forest">
          Resume analysis ID
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={analysisId}
            onChange={(e) => setAnalysisId(e.target.value)}
            placeholder="Paste your analysis ID"
            className="min-w-0 flex-1 rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-forest"
          />

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-cream disabled:opacity-60"
          >
            <Sparkles size={17} />

            {loading ? "Generating…" : "Generate questions"}
          </button>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {/* Generated Questions */}
      <div className="space-y-5">
        {questions.map((q, i) => (
          <article
            key={q._id}
            className="rounded-2xl border border-border bg-surface p-5 md:p-6"
          >
            {/* Question Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-mutedBrown">
                Question {i + 1}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  q.difficulty === "Easy"
                    ? "bg-green-100 text-green-800"
                    : q.difficulty === "Hard"
                      ? "bg-red-100 text-red-700"
                      : "bg-sand text-brown"
                }`}
              >
                {q.difficulty}
              </span>
            </div>

            {/* Question */}
            <h2 className="mt-3 font-semibold leading-7 text-forest">
              {q.question}
            </h2>

            {/* Manual Answer */}
            <div className="mt-4">
              <label className="mb-2 block text-sm font-semibold text-forest">
                Write your answer
              </label>

              <textarea
                value={answers[q._id] ?? q.userAnswer ?? ""}
                onChange={(e) => handleAnswerChange(q._id, e.target.value)}
                rows={4}
                placeholder="Write your answer here…"
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-forest"
              />
            </div>

            {/* Manual Answer Actions */}
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => submitAnswer(q)}
                disabled={busy === q._id}
                className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-cream disabled:opacity-60"
              >
                <Send size={15} />

                {busy === q._id ? "Evaluating…" : "Evaluate answer"}
              </button>

              <button
                type="button"
                onClick={() => toggleSuggestedAnswer(q._id)}
                className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-brown"
              >
                {expanded === q._id ? "Hide" : "Show"} suggested answer
                {expanded === q._id ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </button>
            </div>

            {/* Voice Answer Component */}
            <VoiceAnswer
              key={q._id}
              questionId={q._id}
              questionText={q.question}
              initialAnswer={answers[q._id] ?? q.userAnswer ?? ""}
              onEvaluation={(answer, evaluation) =>
                handleVoiceEvaluation(q._id, answer, evaluation)
              }
            />

            {/* Suggested Answer */}
            {expanded === q._id && (
              <div className="mt-4 rounded-xl bg-cream p-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-brown">
                  Suggested answer
                </p>

                <p className="whitespace-pre-wrap text-sm leading-7 text-brown">
                  {q.suggestedAnswer}
                </p>
              </div>
            )}

            {/* AI Evaluation */}
            {q.evaluation && (
              <div className="mt-4 rounded-xl bg-[#E8EFE8] p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-forest">AI evaluation</p>

                  <span className="font-display text-2xl font-semibold text-forest">
                    {q.evaluation.score ?? "—"}/100
                  </span>
                </div>

                {/* Rating */}
                {q.evaluation.rating && (
                  <p className="mt-1 text-sm font-medium text-forest">
                    {q.evaluation.rating}
                  </p>
                )}

                {/* Feedback */}
                {q.evaluation.feedback && (
                  <p className="mt-3 text-sm leading-6 text-forest">
                    {q.evaluation.feedback}
                  </p>
                )}

                {/* Strengths */}
                {q.evaluation.strengths?.map((s, i) => (
                  <p key={i} className="mt-2 text-sm text-forest">
                    ✓ {s}
                  </p>
                ))}

                {/* Improvements */}
                {q.evaluation.improvements?.map((s, i) => (
                  <p key={i} className="mt-2 text-sm text-brown">
                    ↗ {s}
                  </p>
                ))}

                {/* Ideal Answer */}
                {q.evaluation.idealAnswer && (
                  <div className="mt-3 border-t border-forest/15 pt-3">
                    <p className="mb-1 text-xs font-bold uppercase">
                      A stronger answer
                    </p>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-forest">
                      {q.evaluation.idealAnswer}
                    </p>
                  </div>
                )}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Empty State */}
      {!loading && questions.length === 0 && !error && (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <Sparkles size={32} className="mx-auto text-brown" />

          <h3 className="mt-3 font-semibold text-forest">Ready to practice?</h3>

          <p className="mt-2 text-sm text-brown">
            Enter your resume analysis ID and generate personalized interview
            questions.
          </p>
        </div>
      )}
    </div>
  );
}
