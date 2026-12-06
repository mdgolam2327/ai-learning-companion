import { ArrowRight, Check, Copy } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { sendLearnMessage, startLearnSession } from "../../lib/api";
import { TutorMascot } from "../tutor/TutorMascot";

interface LearnChatMessage {
  id: string;
  role: "user" | "teacher";
  content: string;
  timestamp: number;
}

interface LearningChatPageProps {
  onGoToPractice: () => void;
  onGoToDocument: () => void;
}

const SESSION_KEY = "bs_learn_session_id";
const MESSAGES_KEY = "bs_learn_messages";

const QUICK_TOPICS = [
  "Start from Basics",
  "Real-World Analogy",
  "low, high & mid",
  "Step-by-Step Example",
  "Code Walkthrough",
  "Time & Space Complexity",
  "Explain Simpler",
];

function FormattedMessage({ content }: { content: string }) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[#262626]">
      {parts.map((part, idx) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const inner = part.slice(3, -3).replace(/^[a-z]+\n/i, "").trim();
          return (
            <div
              key={idx}
              className="relative rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3"
            >
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(inner);
                  setCopiedIdx(idx);
                  setTimeout(() => setCopiedIdx(null), 1500);
                }}
                className="absolute right-2 top-2 inline-flex items-center gap-1 rounded border border-[#E5E5E5] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] text-[#525252] hover:text-[#171717]"
              >
                {copiedIdx === idx ? (
                  <>
                    <Check className="h-3 w-3 text-[#059669]" strokeWidth={1.75} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" strokeWidth={1.75} />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <pre className="overflow-x-auto pr-12 font-mono text-xs leading-relaxed text-[#171717]">
                {inner}
              </pre>
            </div>
          );
        }

        return (
          <p key={idx} className="whitespace-pre-wrap">
            {part}
          </p>
        );
      })}
    </div>
  );
}

export function LearningChatPage({
  onGoToPractice,
  onGoToDocument,
}: LearningChatPageProps) {
  const [sessionId, setSessionId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  });
  const [messages, setMessages] = useState<LearnChatMessage[]>(() => {
    try {
      const raw = sessionStorage.getItem(MESSAGES_KEY);
      return raw ? (JSON.parse(raw) as LearnChatMessage[]) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (sessionId) sessionStorage.setItem(SESSION_KEY, sessionId);
      sessionStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    } catch {
      // Ignore sessionStorage errors
    }
  }, [sessionId, messages]);

  const initSession = useCallback(async () => {
    setInitializing(true);
    setError(null);
    try {
      const res = await startLearnSession();
      setSessionId(res.sessionId);
      setMessages([
        {
          id: `teacher-${Date.now()}`,
          role: "teacher",
          content: res.welcomeMessage,
          timestamp: Date.now(),
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the AI teacher. Please try again."
      );
    } finally {
      setInitializing(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionId || messages.length === 0) {
      void initSession();
    }
  }, [sessionId, messages.length, initSession]);

  const sendMessageText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setValidationMsg("Please enter a question or message first.");
      return;
    }
    if (!sessionId || loading) return;

    setValidationMsg(null);
    setError(null);
    const userMsg: LearnChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await sendLearnMessage(
        sessionId,
        trimmed,
        messages.map((m) => ({
          role: m.role,
          content: m.content,
          timestamp: m.timestamp,
        }))
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `teacher-${Date.now()}`,
          role: "teacher",
          content: res.reply,
          timestamp: Date.now(),
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error while contacting the AI teacher."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessageText(input);
  };

  return (
    <div className="animate-fade-slide-up mx-auto max-w-3xl space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] px-5 py-4">
        <div className="flex items-center gap-3">
          <TutorMascot mood={loading ? "thinking" : "idle"} size="sm" />
          <div>
            <h2 className="text-sm font-semibold text-[#171717]">
              Learn Binary Search — AI Teacher
            </h2>
            <button
              type="button"
              onClick={onGoToDocument}
              className="text-xs text-[#737373] underline decoration-[#D4D4D4] underline-offset-4 hover:text-[#171717]"
            >
              Back to Learning Document
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoToPractice}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#27272A] transition-colors"
        >
          <span>I&apos;m Ready to Practice</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Quick Topic Pills */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_TOPICS.map((topic) => (
          <button
            key={topic}
            type="button"
            disabled={loading || initializing || !sessionId}
            onClick={() => void sendMessageText(`Teach me: ${topic}`)}
            className="rounded-full border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1 text-xs text-[#525252] hover:border-[#18181B] hover:text-[#171717] disabled:opacity-40 transition-colors"
          >
            {topic}
          </button>
        ))}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-xs text-[#171717]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void initSession()}
            className="rounded-md bg-[#18181B] px-3 py-1 font-medium text-white hover:bg-[#27272A]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Conversation Stream */}
      <div data-lenis-prevent className="max-h-[55vh] space-y-4 overflow-y-auto pr-1">
        {initializing && messages.length === 0 && (
          <div className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-6 text-center text-sm text-[#525252]">
            Starting your Binary Search lesson...
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`animate-fade-slide-up flex items-start gap-3 ${
              msg.role === "user"
                ? "rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3"
                : "border-l-2 border-[#18181B] pl-4 py-1"
            }`}
          >
            {msg.role === "teacher" && <TutorMascot mood="idle" size="sm" />}
            <div className="min-w-0 flex-1">
              <div className="mb-1 text-xs font-semibold text-[#171717]">
                {msg.role === "teacher" ? "AI Teacher" : "You"}
              </div>
              <FormattedMessage content={msg.content} />
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2.5 pl-4 text-xs text-[#737373]">
            <TutorMascot mood="thinking" size="sm" />
            <span>Teacher is writing...</span>
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-3"
      >
        <textarea
          data-lenis-prevent
          rows={3}
          value={input}
          disabled={loading || initializing || !sessionId}
          onChange={(e) => {
            setInput(e.target.value);
            if (validationMsg) setValidationMsg(null);
          }}
          placeholder="Ask any question about Binary Search, or reply to your teacher..."
          className="w-full resize-none bg-transparent text-sm leading-relaxed text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none disabled:opacity-50"
        />
        {validationMsg && (
          <p className="mt-1 text-xs text-[#525252]">{validationMsg}</p>
        )}
        <div className="mt-2 flex items-center justify-end border-t border-[#F5F5F5] pt-2.5">
          <button
            type="submit"
            disabled={loading || initializing || !sessionId}
            className="rounded-md bg-[#18181B] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#27272A] disabled:opacity-40 transition-colors"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}
