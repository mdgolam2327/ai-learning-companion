import type { RunStateResponse } from "../../types/tutor";

interface RunProgressProps {
  run: RunStateResponse;
}

export function RunProgress({ run }: RunProgressProps) {
  const effectiveMaxHints = run.clarificationUsed ? 1 : run.maxHints;
  const clarificationText = run.clarificationUsed
    ? "Clarification Used"
    : "Clarification Available";

  return (
    <div className="font-mono text-xs text-[#525252]">
      Turn {run.turnCount}/{run.maxTurns} · Hints {run.hintCount}/
      {effectiveMaxHints} · {clarificationText}
    </div>
  );
}
