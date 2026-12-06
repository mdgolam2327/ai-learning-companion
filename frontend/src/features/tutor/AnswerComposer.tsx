import { useState, type FormEvent } from "react";

interface AnswerComposerProps {
  disabled: boolean;
  submitting: boolean;
  onSubmit: (message: string) => Promise<void>;
  onShowSolution: () => Promise<void>;
}

export function AnswerComposer({
  disabled,
  submitting,
  onSubmit,
  onShowSolution,
}: AnswerComposerProps) {
  const [text, setText] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (disabled || submitting) return;
    const value = text;
    setText("");
    await onSubmit(value);
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-3"
    >
      <textarea
        id="learner-answer"
        data-lenis-prevent
        rows={4}
        value={text}
        disabled={disabled || submitting}
        onChange={(e) => setText(e.target.value)}
        placeholder="Trace each iteration: low, high, mid, array[mid], and final index..."
        className="w-full resize-none bg-transparent text-sm leading-relaxed text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none disabled:opacity-50"
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5F5F5] pt-2.5">
        <span className="text-xs text-[#737373]">
          Every submission consumes 1 turn.
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={disabled || submitting}
            onClick={() => void onShowSolution()}
            className="rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-40 transition-colors"
          >
            Show Solution
          </button>
          <button
            type="submit"
            disabled={disabled || submitting}
            className="rounded-md bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#27272A] disabled:opacity-40 transition-colors"
          >
            {submitting ? "Evaluating..." : "Submit Answer"}
          </button>
        </div>
      </div>
    </form>
  );
}
