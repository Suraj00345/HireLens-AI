import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, FileText, X, Sparkles } from "lucide-react";
import api from "../services/api";

export default function ResumeAnalyzer() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [jobRole, setJobRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectFile = (selected?: File) => {
    if (!selected) return;
    if (selected.type !== "application/pdf") {
      setError("Please select a PDF file.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("PDF must be smaller than 5 MB.");
      return;
    }
    setError("");
    setFile(selected);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!file || !jobRole.trim()) {
      setError("Choose a PDF and enter the target job role.");
      return;
    }
    const form = new FormData();
    form.append("resume", file);
    form.append("jobRole", jobRole.trim());
    form.append("jobDescription", jobDescription.trim());
    try {
      setLoading(true);
      const { data } = await api.post("/resume/analyze", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const result = data.analysis || data.data || data;
      const id = result._id || result.id;
      if (!id)
        throw new Error(
          "Analysis completed, but the response did not include an analysis ID.",
        );
      navigate(`/analysis/${id}`);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to analyze this resume.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-brown">
          Resume intelligence
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-forest md:text-4xl">
          Analyze your resume
        </h1>
        <p className="mt-2 text-sm text-brown">
          Compare your resume against a target role and uncover opportunities to
          improve.
        </p>
      </div>
      <form
        onSubmit={submit}
        className="space-y-6 rounded-3xl border border-border bg-surface p-5 shadow-soft md:p-8"
      >
        <div>
          <label className="mb-2 block text-sm font-semibold text-forest">
            Target job role *
          </label>
          <input
            value={jobRole}
            onChange={(e) => setJobRole(e.target.value)}
            placeholder="e.g. Full Stack Developer"
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-forest"
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-forest">
            Job description{" "}
            <span className="font-normal text-mutedBrown">
              (optional but recommended)
            </span>
          </label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={6}
            placeholder="Paste the job description here…"
            className="w-full resize-y rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-forest"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-forest">
            Resume PDF *
          </label>
          {!file ? (
            <label className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-mutedBrown/40 bg-cream/60 px-5 py-10 text-center transition hover:border-forest">
              <UploadCloud size={34} className="text-forest" />
              <span className="mt-3 font-semibold text-forest">
                Choose a PDF or drag it here
              </span>
              <span className="mt-1 text-xs text-mutedBrown">
                PDF only · Maximum 5 MB
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => selectFile(e.target.files?.[0])}
              />
            </label>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-border bg-cream p-4">
              <div className="flex items-center gap-3">
                <FileText className="text-forest" />
                <div>
                  <p className="text-sm font-medium text-forest">{file.name}</p>
                  <p className="text-xs text-mutedBrown">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="rounded-lg p-2 text-brown hover:bg-sand"
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>
        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-4 text-sm font-semibold text-cream hover:bg-forestLight disabled:opacity-60"
        >
          <Sparkles size={18} />
          {loading ? "Analyzing resume…" : "Analyze my resume"}
        </button>
        <p className="text-center text-xs text-mutedBrown">
          Your resume is processed for this analysis. Avoid uploading sensitive
          information you don't need analyzed.
        </p>
      </form>
    </div>
  );
}
