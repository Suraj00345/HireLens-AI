import { useCallback, useEffect, useRef, useState } from "react";
import { Send, Bot, User, Trash2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";

type Message = {
  _id?: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
};

const extractAssistantText = (data: any): string | null => {
  if (!data || typeof data !== "object") return null;

  const keys = [
    "assistantMessage",
    "assistantResponse",
    "aiResponse",
    "reply",
    "response",
    "replyText",
    "content",
    "text",
  ];

  const extract = (obj: any, depth = 0): string | null => {
    if (!obj || typeof obj !== "object" || depth > 4) return null;

    for (const key of keys) {
      const value = obj[key];

      if (typeof value === "string" && value.trim()) {
        return value.trim();
      }

      if (value && typeof value === "object") {
        if (typeof value.content === "string" && value.content.trim()) {
          return value.content.trim();
        }

        const nested = extract(value, depth + 1);
        if (nested) return nested;
      }
    }

    // Check common nested response containers.
    for (const key of ["data", "result", "chat"]) {
      const nested = extract(obj[key], depth + 1);
      if (nested) return nested;
    }

    return null;
  };

  return extract(data);
};

export default function ChatAssistant() {
  const [params] = useSearchParams();
  const [analysisId, setAnalysisId] = useState(params.get("analysisId") || "");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [error, setError] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const fetchHistory = useCallback(async (id: string) => {
    const { data } = await api.get(`/chat/${id.trim()}`);
    const list = Array.isArray(data)
      ? data
      : data.messages || data.data?.messages || data.data || [];
    setMessages(Array.isArray(list) ? list : []);
  }, []);

  useEffect(() => {
    const id = params.get("analysisId")?.trim();
    if (!id) return;
    setAnalysisId(id);
    setError("");
    setInitialLoading(true);
    fetchHistory(id)
      .catch((err: any) => {
        setError(err.response?.data?.message || "Could not load chat history.");
      })
      .finally(() => setInitialLoading(false));
  }, [params, fetchHistory]);

  const loadHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessages([]);
    if (!analysisId.trim()) {
      setError("Enter a resume analysis ID to start a conversation.");
      return;
    }
    try {
      setInitialLoading(true);
      await fetchHistory(analysisId);
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not load chat history.");
    } finally {
      setInitialLoading(false);
    }
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedId = analysisId.trim();
    const message = input.trim();

    if (!message || !trimmedId || loading) return;

    setInput("");
    setError("");

    // Show user message immediately.
    setMessages((old) => [...old, { role: "user", content: message }]);

    try {
      setLoading(true);

      const { data } = await api.post("/chat/message", {
        analysisId: trimmedId,
        message,
      });

      console.log("CHAT API RESPONSE:", data);

      // If backend returns the updated conversation.
      const fullList =
        data?.messages || data?.data?.messages || data?.chat?.messages;

      if (Array.isArray(fullList)) {
        setMessages(fullList);
        return;
      }

      // Extract the actual AI response.
      const replyText = extractAssistantText(data);

      if (replyText) {
        setMessages((old) => [
          ...old,
          { role: "assistant", content: replyText },
        ]);
      } else {
        // If the response isn't included, fetch saved history.
        const historyResponse = await api.get(`/chat/${trimmedId}`);
        const historyData = historyResponse.data;

        const history = Array.isArray(historyData)
          ? historyData
          : historyData?.messages ||
            historyData?.data?.messages ||
            historyData?.data ||
            [];

        if (Array.isArray(history)) {
          setMessages(history);
        } else {
          setError("AI replied, but the conversation could not be refreshed.");
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Message could not be sent.");
    } finally {
      setLoading(false);
    }
  };

  const clear = async () => {
    if (!analysisId.trim() || !window.confirm("Clear this conversation?"))
      return;
    try {
      await api.delete(`/chat/${analysisId.trim()}`);
      setMessages([]);
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not clear chat.");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-brown">
          Career copilot
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-forest md:text-4xl">
          AI resume assistant
        </h1>
        <p className="mt-2 text-sm text-brown">
          Ask questions about your resume, skills, career direction or target
          role.
        </p>
      </div>
      <form
        onSubmit={loadHistory}
        className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row"
      >
        <input
          value={analysisId}
          onChange={(e) => setAnalysisId(e.target.value)}
          placeholder="Resume analysis ID"
          className="min-w-0 flex-1 rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-forest"
        />
        <button
          disabled={initialLoading}
          className="rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-cream disabled:opacity-60"
        >
          {initialLoading ? "Loading…" : "Load conversation"}
        </button>
      </form>
      <section className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-border bg-surface">
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-sand p-2 text-forest">
              <Bot size={20} />
            </span>
            <div>
              <p className="font-semibold text-forest">HireLens AI</p>
              <p className="text-xs text-mutedBrown">Resume-aware assistant</p>
            </div>
          </div>
          <button
            onClick={clear}
            title="Clear conversation"
            className="rounded-lg p-2 text-brown hover:bg-cream"
          >
            <Trash2 size={17} />
          </button>
        </header>
        <div className="flex-1 space-y-4 overflow-y-auto p-4 md:p-5">
          {messages.length === 0 && (
            <div className="mx-auto mt-16 max-w-sm text-center">
              <Bot size={34} className="mx-auto text-mutedBrown" />
              <h2 className="mt-4 font-display text-xl font-semibold text-forest">
                What would you like to work on?
              </h2>
              <p className="mt-2 text-sm leading-6 text-brown">
                Load a resume analysis, then ask for feedback, explanations or
                interview guidance.
              </p>
            </div>
          )}
          {messages.map((m, i) => (
            <div
              key={m._id || i}
              className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}
            >
              <div
                className={`flex max-w-[85%] gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <span
                  className={`mt-1 h-8 w-8 shrink-0 rounded-full p-2 ${m.role === "user" ? "bg-sand text-forest" : "bg-forest text-cream"}`}
                >
                  {m.role === "user" ? <User size={16} /> : <Bot size={16} />}
                </span>
                <p
                  className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${m.role === "user" ? "bg-forest text-cream" : "bg-cream text-brown"}`}
                >
                  {m.content}
                </p>
              </div>
            </div>
          ))}
          {loading && (
            <p className="text-sm text-mutedBrown">HireLens is thinking…</p>
          )}
          <div ref={bottom} />
        </div>
        {error && <p className="px-4 pb-2 text-sm text-red-600">{error}</p>}
        <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask something about your resume…"
            className="min-w-0 flex-1 rounded-xl bg-cream px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-forest"
            disabled={!analysisId.trim()}
          />
          <button
            disabled={!analysisId.trim() || !input.trim() || loading}
            className="rounded-xl bg-forest px-4 text-cream disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </form>
      </section>
    </div>
  );
}
