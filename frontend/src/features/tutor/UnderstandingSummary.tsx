import type { Summary, UnderstandingLabel } from "../../types/tutor";
import { TutorMascot } from "./TutorMascot";

const LABEL_STYLE: Record<UnderstandingLabel, string> = {
  "Demonstrated Understanding":
    "border-[#166534]/30 bg-[#166534]/5 text-[#166534]",
  Developing: "border-[#D4D4D4] bg-[#F5F5F5] text-[#171717]",
  "Getting Started": "border-[#E5E5E5] bg-[#FAFAFA] text-[#525252]",
};

interface UnderstandingSummaryProps {
  summary: Summary;
  onStartNewRun: () => Promise<void>;
}

export function UnderstandingSummary({
  summary,
  onStartNewRun,
}: UnderstandingSummaryProps) {
  const isCelebration =
    summary.label === "Demonstrated Understanding" ||
    summary.label === "Developing";

  return (
    <section className="animate-fade-slide-up rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <TutorMascot mood={isCelebration ? "celebrate" : "idle"} size="md" />
          <div>
            <div className="text-xs font-medium text-[#737373]">
              Understanding Summary
            </div>
            <span
              className={`mt-1.5 inline-block rounded border px-2.5 py-0.5 text-xs font-medium ${LABEL_STYLE[summary.label]}`}
            >
              {summary.label}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void onStartNewRun()}
          className="rounded-md bg-[#18181B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#27272A] transition-colors"
        >
          Start New Run
        </button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#262626]">
        {summary.reason}
      </p>

      <div className="mt-4 border-t border-[#F5F5F5] pt-3">
        <div className="text-xs font-medium text-[#171717]">Next Step</div>
        <p className="mt-1 text-xs leading-relaxed text-[#525252]">
          {summary.nextStep}
        </p>
      </div>
    </section>
  );
}
