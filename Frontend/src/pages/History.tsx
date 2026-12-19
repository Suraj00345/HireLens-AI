import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileSearch, Trash2, ExternalLink } from "lucide-react";
import api from "../services/api";

type Analysis = {
  _id: string;
  jobRole: string;
  atsScore: number;
  fileName: string;
  createdAt: string;
};

export default function History() {
  const [items, setItems] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    api
      .get("/resume/history")
      .then(({ data }) =>
        setItems(data.analyses || data.history || data.data || []),
      )
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load history."),
      )
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);

  const remove = async (id: string) => {
    if (!window.confirm("Delete this resume analysis?")) return;
    try {
      await api.delete(`/resume/${id}`);
      setItems((old) => old.filter((x) => x._id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not delete analysis.");
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-brown">
          Your activity
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-forest md:text-4xl">
          Analysis history
        </h1>
        <p className="mt-2 text-sm text-brown">
          Review previous resume reports and track your progress.
        </p>
      </div>
      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        {loading ? (
          <p className="p-8 text-center text-sm text-brown">Loading history…</p>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <FileSearch size={34} className="mx-auto text-mutedBrown" />
            <h2 className="mt-3 font-semibold text-forest">No analyses yet</h2>
            <p className="mt-1 text-sm text-brown">
              Your saved reports will appear here.
            </p>
            <Link
              to="/analyzer"
              className="mt-4 inline-block rounded-lg bg-forest px-4 py-2 text-sm text-cream"
            >
              Analyze a resume
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <p className="truncate font-semibold text-forest">
                      {item.jobRole}
                    </p>
                    <span className="text-mutedBrown/50">·</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-mutedBrown">
                    {item.fileName || "Resume"} ·{" "}
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <p className="rounded-lg bg-sand px-3 py-2 text-sm font-semibold text-forest">
                    {item._id}
                  </p>
                  <span className="rounded-lg bg-sand px-3 py-2 text-sm font-semibold text-forest">
                    ATS {item.atsScore}%
                  </span>
                  <Link
                    to={`/analysis/${item._id}`}
                    title="View report"
                    className="rounded-lg border border-border p-2 text-forest hover:bg-cream"
                  >
                    <ExternalLink size={17} />
                  </Link>
                  <button
                    onClick={() => remove(item._id)}
                    title="Delete analysis"
                    className="rounded-lg border border-border p-2 text-brown hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
