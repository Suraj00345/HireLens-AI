import { Link } from "react-router-dom";
import {
  FileSearch,
  Sparkles,
  MessageSquare,
  Mic,
  ArrowUpRight,
  FileText,
} from "lucide-react";
import { useEffect, useState } from "react";
import api from "../services/api";

type Analysis = {
  _id: string;
  jobRole: string;
  atsScore: number;
  createdAt: string;
};

export default function Dashboard() {
  const [history, setHistory] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/resume/history")
      .then(({ data }) =>
        setHistory(data.analyses || data.history || data.data || []),
      )
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, []);

  const average = history.length
    ? Math.round(
        history.reduce((sum, item) => sum + (item.atsScore || 0), 0) /
          history.length,
      )
    : 0;

  const actions = [
    {
      title: "Analyze resume",
      detail: "Check your ATS score and skill gaps.",
      to: "/analyzer",
      icon: FileSearch,
    },
    {
      title: "Improve resume",
      detail: "Get actionable writing suggestions.",
      to: "/improver",
      icon: Sparkles,
    },
    {
      title: "AI assistant",
      detail: "Ask questions about your resume.",
      to: "/chat",
      icon: MessageSquare,
    },
    {
      title: "Interview prep",
      detail: "Practice role-specific questions.",
      to: "/interview",
      icon: Mic,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-forest p-7 text-cream md:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cream/60">
          Your career workspace
        </p>
        <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-semibold md:text-5xl">
              Make your next application count.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-cream/70">
              Understand how your resume matches a role, identify skill gaps and
              prepare with confidence.
            </p>
          </div>
          <Link
            to="/analyzer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cream px-5 py-3 text-sm font-semibold text-forest hover:bg-white"
          >
            Analyze resume <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat
          title="Resume analyses"
          value={loading ? "—" : history.length}
          note="Total analyses saved"
        />
        <Stat
          title="Average ATS score"
          value={loading ? "—" : `${average}%`}
          note="Across your saved analyses"
        />
        <Stat
          title="Latest analysis"
          value={history[0] ? `${history[0].atsScore}%` : "—"}
          note={history[0]?.jobRole || "No analysis yet"}
        />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-forest">
              Your workspace
            </h2>
            <p className="mt-1 text-sm text-brown">
              Tools to move your career forward.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {actions.map(({ title, detail, to, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group rounded-2xl border border-border bg-surface p-5 shadow-soft transition hover:-translate-y-1 hover:border-forest/30"
            >
              <div className="flex items-start justify-between">
                <span className="rounded-xl bg-sand p-3 text-forest">
                  <Icon size={22} />
                </span>
                <ArrowUpRight
                  className="text-mutedBrown transition group-hover:text-forest"
                  size={19}
                />
              </div>
              <h3 className="mt-5 font-semibold text-forest">{title}</h3>
              <p className="mt-2 text-sm text-brown">{detail}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-forest">
            Recent analyses
          </h2>
          <Link
            to="/history"
            className="text-sm font-semibold text-forest hover:underline"
          >
            View history
          </Link>
        </div>
        {loading ? (
          <p className="text-sm text-brown">Loading your analyses…</p>
        ) : history.length === 0 ? (
          <div className="rounded-xl bg-cream p-6 text-center">
            <FileText className="mx-auto text-mutedBrown" size={28} />
            <p className="mt-3 font-medium text-forest">
              No resume analyses yet
            </p>
            <p className="mt-1 text-sm text-brown">
              Upload your first resume to get started.
            </p>
            <Link
              to="/analyzer"
              className="mt-4 inline-block rounded-lg bg-forest px-4 py-2 text-sm text-cream"
            >
              Analyze resume
            </Link>
          </div>
        ) : (
          history.slice(0, 5).map((item) => (
            <Link
              key={item._id}
              to={`/analysis/${item._id}`}
              className="flex items-center justify-between gap-4 border-t border-border py-4 first:border-0"
            >
              <div>
                <p className="font-medium text-forest">{item.jobRole}</p>
                <p className="mt-1 text-xs text-mutedBrown">
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>
              <span className="rounded-lg bg-sand px-3 py-2 text-sm font-semibold text-forest">
                {item.atsScore}%
              </span>
            </Link>
          ))
        )}
      </section>
    </div>
  );
}

function Stat({
  title,
  value,
  note,
}: {
  title: string;
  value: string | number;
  note: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="text-sm text-brown">{title}</p>
      <p className="mt-3 font-display text-3xl font-semibold text-forest">
        {value}
      </p>
      <p className="mt-1 text-xs text-mutedBrown">{note}</p>
    </div>
  );
}
