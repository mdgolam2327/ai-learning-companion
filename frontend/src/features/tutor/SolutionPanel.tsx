import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

interface TraceRow {
  iteration: number;
  low: number;
  high: number;
  mid: number;
  midValue: number;
  decision: string;
}

const TRACE_ROWS: TraceRow[] = [
  {
    iteration: 1,
    low: 0,
    high: 8,
    mid: 4,
    midValue: 23,
    decision: "23 < 31 -> low = 5",
  },
  {
    iteration: 2,
    low: 5,
    high: 8,
    mid: 6,
    midValue: 38,
    decision: "38 > 31 -> high = 5",
  },
  {
    iteration: 3,
    low: 5,
    high: 5,
    mid: 5,
    midValue: 31,
    decision: "31 == 31 -> Found",
  },
];

interface SolutionPanelProps {
  array: readonly number[];
}

export function SolutionPanel({ array }: SolutionPanelProps) {
  const [activeIteration, setActiveIteration] = useState<number>(1);
  const gridRef = useRef<HTMLDivElement>(null);
  const current =
    TRACE_ROWS.find((r) => r.iteration === activeIteration) ?? TRACE_ROWS[0];

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".mid-cell-active",
        { scale: 0.94 },
        { scale: 1, duration: 0.25, ease: "power2.out" }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [activeIteration]);

  return (
    <section className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#525252]">
          Worked Reference Solution
        </h3>
        <div className="flex items-center gap-1">
          {TRACE_ROWS.map((row) => (
            <button
              key={row.iteration}
              type="button"
              onClick={() => setActiveIteration(row.iteration)}
              className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
                activeIteration === row.iteration
                  ? "bg-[#18181B] text-white"
                  : "text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717]"
              }`}
            >
              Step {row.iteration}
            </button>
          ))}
        </div>
      </div>

      <div ref={gridRef} className="mt-4 grid grid-cols-9 gap-1.5">
        {array.map((value, idx) => {
          const inRange = idx >= current.low && idx <= current.high;
          const isMid = idx === current.mid;
          return (
            <div key={idx} className="flex flex-col items-center">
              <div
                className={`flex h-9 w-full items-center justify-center rounded border font-mono text-xs font-medium transition-colors ${
                  isMid
                    ? "mid-cell-active border-[#18181B] bg-[#18181B] text-white"
                    : inRange
                      ? "border-[#D4D4D4] bg-[#F5F5F5] text-[#171717]"
                      : "border-[#F0F0F0] bg-[#FAFAFA] text-[#A3A3A3]"
                }`}
              >
                {value}
              </div>
              <span className="mt-1 font-mono text-[10px] text-[#737373]">
                {isMid ? `mid=${idx}` : idx}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E5E5E5] text-[#737373]">
              <th className="py-2 pr-3 font-medium">Iter</th>
              <th className="py-2 pr-3 font-medium">Low</th>
              <th className="py-2 pr-3 font-medium">High</th>
              <th className="py-2 pr-3 font-medium">Mid</th>
              <th className="py-2 pr-3 font-medium">Array[Mid]</th>
              <th className="py-2 font-medium">Decision</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {TRACE_ROWS.map((row) => (
              <tr
                key={row.iteration}
                onClick={() => setActiveIteration(row.iteration)}
                className={`cursor-pointer border-b border-[#F5F5F5] ${
                  activeIteration === row.iteration
                    ? "bg-[#F5F5F5] text-[#171717]"
                    : "text-[#525252] hover:bg-[#FAFAFA]"
                }`}
              >
                <td className="py-2 pr-3">{row.iteration}</td>
                <td className="py-2 pr-3">{row.low}</td>
                <td className="py-2 pr-3">{row.high}</td>
                <td className="py-2 pr-3">{row.mid}</td>
                <td className="py-2 pr-3">{row.midValue}</td>
                <td className="py-2">{row.decision}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap gap-6 font-mono text-xs text-[#525252]">
        <span>
          Final Index: <strong className="text-[#171717]">5</strong>
        </span>
        <span>
          Middle Elements Inspected: <strong className="text-[#171717]">3</strong>
        </span>
      </div>
    </section>
  );
}
