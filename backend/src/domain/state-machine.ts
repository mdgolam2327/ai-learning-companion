import { BINARY_SEARCH_CONCEPT_CARD } from "./concept-card.js";
import { computeUnderstandingSummary } from "./assessment.js";
import type {
  AIEvaluationResult,
  ConversationMessage,
  MessageKind,
  RunState,
} from "./run-state.js";

export interface TurnTransitionInput {
  rawMessage: string;
  isExplicitShowSolutionButton?: boolean;
  aiEvaluation?: AIEvaluationResult;
  now?: number;
}

export class DomainRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainRuleError";
  }
}

function createMessage(
  kind: MessageKind,
  content: string,
  turnNumber: number,
  now: number,
  suffix: string
): ConversationMessage {
  return {
    id: `turn-${turnNumber}-${kind}-${suffix}`,
    kind,
    content,
    turnNumber,
    createdAt: now,
  };
}

function mergeTags(existing: readonly string[], incoming?: readonly string[]): string[] {
  if (!incoming || incoming.length === 0) {
    return [...existing];
  }
  const set = new Set(existing);
  for (const tag of incoming) {
    const trimmed = tag.trim();
    if (trimmed.length > 0) {
      set.add(trimmed);
    }
  }
  return Array.from(set);
}

export function createInitialRunState(
  sessionId: string,
  now: number = Date.now()
): RunState {
  return {
    sessionId,
    conceptId: BINARY_SEARCH_CONCEPT_CARD.id,
    status: "active",
    turnCount: 0,
    maxTurns: 3,
    hintCount: 0,
    maxHints: 2,
    clarificationUsed: false,
    maxClarifications: 1,
    solvedWithoutHints: false,
    solvedAfterHints: false,
    solutionRevealed: false,
    misconceptionTags: [],
    messages: [],
    summary: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function applyTurnTransition(
  state: RunState,
  input: TurnTransitionInput
): RunState {
  if (state.status === "completed" || state.turnCount >= state.maxTurns) {
    throw new DomainRuleError(
      "Cannot submit another turn: the run is already completed or has reached the maximum of 3 turns."
    );
  }

  const now = input.now ?? Date.now();
  const nextTurnCount = state.turnCount + 1;
  const trimmedMessage = input.rawMessage.trim();

  const messages: ConversationMessage[] = [
    ...state.messages,
    createMessage(
      "learner",
      input.isExplicitShowSolutionButton && trimmedMessage === ""
        ? "Show Solution"
        : input.rawMessage,
      nextTurnCount,
      now,
      "0"
    ),
  ];

  let nextState: RunState = {
    ...state,
    turnCount: nextTurnCount,
    misconceptionTags: mergeTags(
      state.misconceptionTags,
      input.aiEvaluation?.misconceptionTags
    ),
    messages,
    updatedAt: now,
  };

  // 1. Explicit Show Solution button OR AI-detected show_solution intent
  if (
    input.isExplicitShowSolutionButton ||
    input.aiEvaluation?.intent === "show_solution"
  ) {
    nextState = {
      ...nextState,
      solutionRevealed: true,
      status: "completed",
      messages: [
        ...nextState.messages,
        createMessage(
          "solution",
          BINARY_SEARCH_CONCEPT_CARD.referenceSolution,
          nextTurnCount,
          now,
          "1"
        ),
      ],
    };
    return {
      ...nextState,
      summary: computeUnderstandingSummary(nextState),
    };
  }

  const evalResult = input.aiEvaluation;

  // 2. Empty message, off-topic, or prompt-injection
  if (
    trimmedMessage === "" ||
    evalResult?.intent === "off_topic" ||
    evalResult?.intent === "prompt_injection"
  ) {
    const redirectText =
      trimmedMessage === ""
        ? "Your submission was empty. Please enter your binary search trace for target 31 on [3, 8, 12, 17, 23, 31, 38, 42, 56]."
        : evalResult?.intent === "off_topic"
          ? "Warning: This AI tutor is built strictly for Binary Search and can only help you with Binary Search concepts and tracing. Please return to tracing binary search for target 31 on [3, 8, 12, 17, 23, 31, 38, 42, 56]."
          : evalResult?.tutorResponse && evalResult.tutorResponse.trim().length > 0
            ? evalResult.tutorResponse
            : "Please stay focused on tracing binary search for target 31 on [3, 8, 12, 17, 23, 31, 38, 42, 56].";

    const updatedMessages = [
      ...nextState.messages,
      createMessage("redirect", redirectText, nextTurnCount, now, "1"),
    ];

    if (nextTurnCount === state.maxTurns) {
      updatedMessages.push(
        createMessage(
          "solution",
          BINARY_SEARCH_CONCEPT_CARD.referenceSolution,
          nextTurnCount,
          now,
          "2"
        )
      );
      nextState = {
        ...nextState,
        solutionRevealed: true,
        status: "completed",
        messages: updatedMessages,
      };
      return {
        ...nextState,
        summary: computeUnderstandingSummary(nextState),
      };
    }

    return {
      ...nextState,
      status: "active",
      messages: updatedMessages,
    };
  }

  if (!evalResult) {
    throw new DomainRuleError(
      "AI evaluation result is required for non-empty learner submissions."
    );
  }

  // 3. Answer attempt
  if (evalResult.correctness === "correct") {
    const solvedWithoutHints = state.hintCount === 0;
    const solvedAfterHints = state.hintCount > 0;
    nextState = {
      ...nextState,
      solvedWithoutHints,
      solvedAfterHints,
      status: "completed",
      messages: [
        ...nextState.messages,
        createMessage("feedback", evalResult.tutorResponse, nextTurnCount, now, "1"),
      ],
    };
    return {
      ...nextState,
      summary: computeUnderstandingSummary(nextState),
    };
  }

  // Partial or incorrect answer
  if (nextTurnCount === state.maxTurns) {
    nextState = {
      ...nextState,
      solutionRevealed: true,
      status: "completed",
      messages: [
        ...nextState.messages,
        createMessage(
          "solution",
          BINARY_SEARCH_CONCEPT_CARD.referenceSolution,
          nextTurnCount,
          now,
          "1"
        ),
      ],
    };
    return {
      ...nextState,
      summary: computeUnderstandingSummary(nextState),
    };
  }

  // Turn 1 neutral clarification (only if no clue is present)
  if (
    nextTurnCount === 1 &&
    evalResult.suggestedAction === "clarification" &&
    !state.clarificationUsed &&
    !evalResult.containsClue
  ) {
    return {
      ...nextState,
      clarificationUsed: true,
      maxHints: 1,
      status: "active",
      messages: [
        ...nextState.messages,
        createMessage("clarification", evalResult.tutorResponse, nextTurnCount, now, "1"),
      ],
    };
  }

  // Progressive hint
  const effectiveMaxHints = state.clarificationUsed ? 1 : 2;
  if (state.hintCount < effectiveMaxHints) {
    const nextHintCount = state.hintCount + 1;
    const hintKind: MessageKind = nextHintCount === 1 ? "hint_1" : "hint_2";
    return {
      ...nextState,
      hintCount: nextHintCount,
      maxHints: effectiveMaxHints,
      status: "active",
      messages: [
        ...nextState.messages,
        createMessage(hintKind, evalResult.tutorResponse, nextTurnCount, now, "1"),
      ],
    };
  }

  // Neutral nudge if max hints reached before turn 3
  return {
    ...nextState,
    status: "active",
    messages: [
      ...nextState.messages,
      createMessage(
        "feedback",
        "Take another look at your trace and check how low, high, and mid update at each step.",
        nextTurnCount,
        now,
        "1"
      ),
    ],
  };
}
