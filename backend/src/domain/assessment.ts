import type { RunState, Summary } from "./run-state.js";

function pickNextStepForTags(tags: readonly string[], isGettingStarted: boolean): string {
  const normalized = tags.map((t) => t.toLowerCase());

  if (normalized.some((t) => t.includes("midpoint") || t.includes("mid"))) {
    return "Practice computing mid = Math.floor((low + high) / 2) at each step on a 7-element sorted array.";
  }
  if (normalized.some((t) => t.includes("boundary") || t.includes("low") || t.includes("high"))) {
    return "Practice updating search boundaries (low = mid + 1 when array[mid] < target, high = mid - 1 when array[mid] > target) on a short trace.";
  }
  if (normalized.some((t) => t.includes("count") || t.includes("inspected") || t.includes("middle"))) {
    return "Practice tracking each middle index inspected (mid) across every iteration of a binary search trace.";
  }

  if (isGettingStarted) {
    return "Start by calculating mid = floor((low + high) / 2) for low = 0 and high = 8, then compare array[mid] to the target.";
  }

  return "Trace another binary search on a sorted array to reinforce boundary updates and midpoint tracking without hints.";
}

export function computeUnderstandingSummary(state: RunState): Summary {
  const turnsUsed = state.turnCount;

  if (state.solvedWithoutHints) {
    const clarificationNote = state.clarificationUsed
      ? " after a neutral clarification"
      : "";
    return {
      label: "Demonstrated Understanding",
      reason: `Correctly traced binary search to index 5 with 3 middle elements inspected in ${turnsUsed} turn${turnsUsed === 1 ? "" : "s"}${clarificationNote} without needing hints.`,
      nextStep:
        "Trace a Binary Search on [3, 8, 12, 17, 23, 31, 38, 42, 56] where the target element is absent (e.g., 25) to practice the low > high termination condition.",
    };
  }

  if (state.solvedAfterHints) {
    const gapNote =
      state.misconceptionTags.length > 0
        ? ` after addressing ${state.misconceptionTags.join(", ")}`
        : "";
    return {
      label: "Developing",
      reason: `Reached the correct binary search trace (index 5, 3 middle elements inspected) in ${turnsUsed} turn${turnsUsed === 1 ? "" : "s"} using ${state.hintCount} hint${state.hintCount === 1 ? "" : "s"}${gapNote}.`,
      nextStep: pickNextStepForTags(state.misconceptionTags, false),
    };
  }

  const reason = state.solutionRevealed
    ? `Used ${turnsUsed} turn${turnsUsed === 1 ? "" : "s"} and required the worked reference solution before completing the full binary search trace.`
    : `Completed ${turnsUsed} turn${turnsUsed === 1 ? "" : "s"} without reaching the full binary search trace.`;

  return {
    label: "Getting Started",
    reason,
    nextStep: pickNextStepForTags(state.misconceptionTags, true),
  };
}
