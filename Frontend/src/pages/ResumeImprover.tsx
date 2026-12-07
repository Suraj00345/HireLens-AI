import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Sparkles, Copy, Check } from "lucide-react";
import api from "../services/api";

type Improvement = {
  section?: string;
  original?: string;
  improved?: string;
  reason?: string;
};
type ResponseData = {
  professionalSummary?: string;
  improvements?: Improvement[];
  keywords?: string[];
};

export default function ResumeImprover() {
  const [params] = useSearchParams();
  const [analysisId, setAnalysisId] = useState(params.get("analysisId") || "");
  const [result, setResult] = useState<ResponseData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const improve = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!analysisId.trim()) {
      setError(
        "Enter a resume analysis ID first. You can find it in your analysis history.",
      );
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.post(`/resume/improve/${analysisId.trim()}`);
      setResult(data.result || data.improvements || data.data || data);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Could not generate suggestions.",
      );
    } finally {
      setLoading(false);
    }
  };

  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    window.setTimeout(() => setCopied(""), 1500);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-brown">
          AI writing studio
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-forest md:text-4xl">
          Improve your resume
        </h1>
        <p className="mt-2 text-sm text-brown">
          Turn AI feedback into clearer, stronger resume content.
        </p>
      </div>
      <form
        onSubmit={improve}
        className="rounded-2xl border border-border bg-surface p-5 md:p-6"
      >
        <label className="mb-2 block text-sm font-semibold text-forest">
          Resume analysis ID
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={analysisId}
            onChange={(e) => setAnalysisId(e.target.value)}
            placeholder="Paste the analysis ID"
            className="min-w-0 flex-1 rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-forest"
          />
          <button
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-cream disabled:opacity-60"
          >
            <Sparkles size={17} />
            {loading ? "Generating…" : "Generate improvements"}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </form>
      {result && (
        <div className="space-y-5">
          {result.professionalSummary && (
            <section className="rounded-2xl border border-border bg-surface p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-forest">
                  Suggested professional summary
                </h2>
                <button
                  onClick={() => copy(result.professionalSummary!, "summary")}
                  className="text-brown"
                >
                  {copied === "summary" ? (
                    <Check size={18} />
                  ) : (
                    <Copy size={18} />
                  )}
                </button>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-7 text-brown">
                {result.professionalSummary}
              </p>
            </section>
          )}
          {(result.improvements || []).map((item, i) => (
            <section
              key={i}
              className="rounded-2xl border border-border bg-surface p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-forest">
                  {item.section || `Improvement ${i + 1}`}
                </h2>
                <button
                  onClick={() => copy(item.improved || "", "item" + i)}
                  className="text-brown"
                >
                  {copied === "item" + i ? (
                    <Check size={18} />
                  ) : (
                    <Copy size={18} />
                  )}
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-cream p-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-mutedBrown">
                    Original
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-brown">
                    {item.original || "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-[#E8EFE8] p-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-forest">
                    Improved
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-forest">
                    {item.improved || "—"}
                  </p>
                </div>
              </div>
              {item.reason && (
                <p className="mt-3 text-sm text-brown">
                  <strong>Why:</strong> {item.reason}
                </p>
              )}
            </section>
          ))}
          {!!result.keywords?.length && (
            <section className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="mb-3 font-display text-xl font-semibold text-forest">
                Suggested keywords
              </h2>
              <div className="flex flex-wrap gap-2">
                {result.keywords.map((k, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-sand px-3 py-2 text-xs font-medium text-forest"
                  >
                    {k}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
