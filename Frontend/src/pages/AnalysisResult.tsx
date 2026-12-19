import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import api from "../services/api";

type Result = {
  _id: string;
  jobRole: string;
  atsScore: number;
  aiResult?: {
    jobMatchPercentage?: number;
    summary?: string;
    strengths?: string[];
    weaknesses?: string[];
    matchedSkills?: string[];
    missingSkills?: string[];
    suggestions?: string[];
    sectionScores?: Record<string, number>;
  };
};

export default function AnalysisResult() {
  const { id } = useParams();
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/resume/${id}`)
      .then(({ data }) => setResult(data.analysis || data.data || data))
      .catch((err) =>
        setError(
          err.response?.data?.message || "Could not load this analysis.",
        ),
      )
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageMessage text="Loading your analysis…" />;
  if (error || !result)
    return <PageMessage text={error || "Analysis not found."} />;

  const ai = result.aiResult || {};
  const score = Number(result.atsScore || 0);
  const jobMatchScore = Number(ai.jobMatchPercentage || 0);

  return (
    <div className="space-y-7">
      <Link
        to="/history"
        className="inline-flex items-center gap-2 text-sm font-medium text-brown hover:text-forest"
      >
        <ArrowLeft size={17} /> Back to history
      </Link>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brown">
            Analysis report
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-forest md:text-4xl">
            {result.jobRole}
          </h1>
          <p className="mt-2 text-sm text-brown">
            Your resume's match report and improvement roadmap.
          </p>
        </div>
        <Link
          to={`/improver?analysisId=${result._id}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-cream"
        >
          <Sparkles size={17} /> Improve resume
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-forest p-6 text-cream">
          <p className="text-sm text-cream/65">ATS score</p>
          <p className="mt-2 font-display text-5xl font-semibold">
            {score}
            <span className="text-2xl">/100</span>
          </p>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-cream"
              style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
            />
          </div>
        </div>
        <Metric
          title="Job match"
          value={`${jobMatchScore ?? "—"}%`}
          note="AI-estimated role alignment"
        />
        <Metric
          title="Matched skills"
          value={ai.matchedSkills?.length ?? "—"}
          note="Skills found in your resume"
        />
      </div>
      <Panel title="AI summary">
        {ai.summary || "No summary was returned for this analysis."}
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Strengths">
          <BulletList items={ai.strengths} icon="check" />
        </Panel>
        <Panel title="Areas to improve">
          <BulletList items={ai.weaknesses} icon="alert" />
        </Panel>
        <Panel title="Matched skills">
          <Tags items={ai.matchedSkills} />
        </Panel>
        <Panel title="Missing or underrepresented skills">
          <Tags items={ai.missingSkills} />
        </Panel>
      </div>
      <Panel title="Recommended next steps">
        <BulletList items={ai.suggestions} icon="tip" />
      </Panel>
      {ai.sectionScores && (
        <Panel title="Section scores">
          <div className="space-y-4">
            {Object.entries(ai.sectionScores).map(([name, value]) => (
              <div key={name}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="capitalize text-forest">{name}</span>
                  <span className="font-semibold text-brown">{value}%</span>
                </div>
                <div className="h-2 rounded-full bg-cream">
                  <div
                    className="h-2 rounded-full bg-forest"
                    style={{
                      width: `${Math.min(100, Math.max(0, Number(value)))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
function Metric({
  title,
  value,
  note,
}: {
  title: string;
  value: string | number;
  note: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <p className="text-sm text-brown">{title}</p>
      <p className="mt-2 font-display text-4xl font-semibold text-forest">
        {value}
      </p>
      <p className="mt-2 text-xs text-mutedBrown">{note}</p>
    </div>
  );
}
function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 md:p-6">
      <h2 className="mb-4 font-display text-xl font-semibold text-forest">
        {title}
      </h2>
      {children}
    </section>
  );
}
function BulletList({
  items,
  icon,
}: {
  items?: string[];
  icon: "check" | "alert" | "tip";
}) {
  const Icon =
    icon === "check"
      ? CheckCircle2
      : icon === "alert"
        ? AlertCircle
        : Lightbulb;
  return items?.length ? (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-sm leading-6 text-brown">
          <Icon size={17} className="mt-1 shrink-0 text-forest" />
          {item}
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-sm text-mutedBrown">No items available.</p>
  );
}
function Tags({ items }: { items?: string[] }) {
  return items?.length ? (
    <div className="flex flex-wrap gap-2">
      {items.map((x, i) => (
        <span
          key={i}
          className="rounded-full bg-sand px-3 py-2 text-xs font-medium text-forest"
        >
          {x}
        </span>
      ))}
    </div>
  ) : (
    <p className="text-sm text-mutedBrown">No skills listed.</p>
  );
}
function PageMessage({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-brown">
      {text}
    </div>
  );
}
