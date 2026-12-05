import { useState } from "react";
import type { ConceptCardView } from "../../types/tutor";
import { TutorMascot } from "./TutorMascot";

interface ConceptCardProps {
  concept: ConceptCardView;
}

export function ConceptCard({ concept }: ConceptCardProps) {
  const [notesOpen, setNotesOpen] = useState(false);

  return (
    <section className="space-y-6">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <TutorMascot mood="idle" size="sm" />
            <h2 className="text-base font-semibold tracking-tight text-[#171717]">
              {concept.title}
            </h2>
          </div>
          <span className="font-mono text-xs font-medium text-[#525252]">
            Target: {concept.target}
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#525252]">
          {concept.prompt}
        </p>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-[#525252]">
          Sorted Array (0-based)
        </div>
        <div className="grid grid-cols-9 gap-1.5">
          {concept.array.map((value, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className="flex h-10 w-full items-center justify-center rounded border border-[#E5E5E5] bg-[#F5F5F5] font-mono text-sm font-medium text-[#171717] transition-transform duration-150 hover:-translate-y-0.5">
                {value}
              </div>
              <span className="mt-1 font-mono text-[11px] text-[#737373]">
                {idx}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[#E5E5E5] pt-4">
        <div className="text-xs font-medium text-[#171717]">
          Required in your trace
        </div>
        <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#525252]">
          <li>
            Initial <code className="font-mono text-[#171717]">low</code> and{" "}
            <code className="font-mono text-[#171717]">high</code> bounds for
            each iteration
          </li>
          <li>
            Midpoint:{" "}
            <code className="font-mono text-[#171717]">
              mid = floor((low + high) / 2)
            </code>
          </li>
          <li>
            Value at{" "}
            <code className="font-mono text-[#171717]">array[mid]</code>{" "}
            compared to{" "}
            <code className="font-mono text-[#171717]">{concept.target}</code>
          </li>
          <li>
            How <code className="font-mono text-[#171717]">low</code> or{" "}
            <code className="font-mono text-[#171717]">high</code> updates after
            each comparison
          </li>
          <li>Final index and total middle elements inspected</li>
        </ul>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setNotesOpen((prev) => !prev)}
          className="text-xs font-medium text-[#525252] underline decoration-[#D4D4D4] underline-offset-4 hover:text-[#171717] transition-colors"
        >
          {notesOpen ? "Hide reference formula" : "Reference formula"}
        </button>
        {notesOpen && (
          <div className="mt-3 space-y-1.5 border-l-2 border-[#E5E5E5] pl-3 text-xs leading-relaxed text-[#525252]">
            {concept.notes.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
