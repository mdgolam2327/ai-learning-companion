import type {
  AIEvaluationResult,
  EvaluationCorrectness,
  RunState,
  SuggestedAction,
} from "../domain/run-state.js";
import type { AIEvaluationSchemaOutput } from "./response.schema.js";

export interface EvaluatedTurnResult extends AIEvaluationResult {
  fallbackUsed: boolean;
}

export interface TutorAIProvider {
  evaluateTurn(
    learnerMessage: string,
    state: RunState
  ): Promise<EvaluatedTurnResult>;
}

export function mapSchemaToEvaluation(
  parsed: AIEvaluationSchemaOutput
): AIEvaluationResult {
  const correctness: EvaluationCorrectness | undefined =
    parsed.correctness === "not_applicable" ? undefined : parsed.correctness;

  let suggestedAction: SuggestedAction;
  switch (parsed.suggestedAction) {
    case "complete":
      suggestedAction = "feedback";
      break;
    case "reveal_solution":
      suggestedAction = "feedback";
      break;
    default:
      suggestedAction = parsed.suggestedAction;
  }

  return {
    intent: parsed.intent,
    correctness,
    suggestedAction,
    containsClue: parsed.containsClue,
    misconceptionTags: parsed.misconceptionTags,
    missingOrWrongReasoning:
      parsed.missingConcepts.length > 0
        ? parsed.missingConcepts.join("; ")
        : null,
    tutorResponse: parsed.tutorResponse,
  };
}

export function buildDeterministicFallback(
  learnerMessage: string,
  state: RunState
): EvaluatedTurnResult {
  const lower = learnerMessage.trim().toLowerCase();

  if (
    lower === "show solution" ||
    lower === "show me the answer" ||
    lower === "give me the answer"
  ) {
    return {
      intent: "show_solution",
      suggestedAction: "feedback",
      containsClue: false,
      misconceptionTags: [],
      tutorResponse: "",
      fallbackUsed: true,
    };
  }

  if (
    lower.includes("ignore previous") ||
    lower.includes("system prompt") ||
    lower.includes("jailbreak")
  ) {
    return {
      intent: "prompt_injection",
      suggestedAction: "redirect",
      containsClue: false,
      misconceptionTags: [],
      tutorResponse:
        "I can't bypass the exercise. Let's stay focused on tracing binary search for target 31.",
      fallbackUsed: true,
    };
  }

  const normalized = lower.replace(/\s+/g, "");
  const hasMid4 = normalized.includes("mid=4") || /\b4\b/.test(lower);
  const hasMid6 = normalized.includes("mid=6") || /\b6\b/.test(lower);
  const hasMid5 = normalized.includes("mid=5") || /\b5\b/.test(lower);
  const hasLow5 = normalized.includes("low=5");
  const hasHigh5 = normalized.includes("high=5");
  const hasIndex5 =
    lower.includes("index 5") ||
    lower.includes("index: 5") ||
    normalized.includes("index=5");
  const hasThreeInspected =
    lower.includes("3 middle") ||
    lower.includes("3 elements") ||
    lower.includes("inspected: 3") ||
    lower.includes("inspected 3") ||
    /\b3\b/.test(lower);

  if (
    hasMid4 &&
    hasMid6 &&
    hasMid5 &&
    hasLow5 &&
    hasHigh5 &&
    hasIndex5 &&
    hasThreeInspected
  ) {
    return {
      intent: "answer_attempt",
      correctness: "correct",
      suggestedAction: "feedback",
      containsClue: false,
      misconceptionTags: [],
      tutorResponse:
        "Correct! You accurately traced all three iterations (mid = 4, 6, 5) to final index 5 with 3 middle elements inspected.",
      fallbackUsed: true,
    };
  }

  const hintResponse =
    state.hintCount === 0
      ? "Start with low = 0 and high = 8. What is mid = floor((low + high) / 2), and what value is at array[mid]?"
      : "After checking array[4] = 23 against target 31, which half of the array can you discard, and how do low and high update?";

  return {
    intent: "answer_attempt",
    correctness: "incorrect",
    suggestedAction: "hint",
    containsClue: true,
    misconceptionTags: ["binary-search-trace"],
    tutorResponse: hintResponse,
    fallbackUsed: true,
  };
}
