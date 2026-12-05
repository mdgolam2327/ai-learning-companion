export type MessageKind =
  | "learner"
  | "feedback"
  | "hint_1"
  | "hint_2"
  | "clarification"
  | "redirect"
  | "solution";

export type UnderstandingLabel =
  | "Demonstrated Understanding"
  | "Developing"
  | "Getting Started";

export type RunStatus = "active" | "completed";

export interface ConversationMessage {
  id: string;
  kind: MessageKind;
  content: string;
  turnNumber: number;
  createdAt: number;
}

export interface Summary {
  label: UnderstandingLabel;
  reason: string;
  nextStep: string;
}

export interface RunState {
  sessionId: string;
  conceptId: string;
  status: RunStatus;
  turnCount: number;
  maxTurns: number;
  hintCount: number;
  maxHints: number;
  clarificationUsed: boolean;
  maxClarifications: number;
  solvedWithoutHints: boolean;
  solvedAfterHints: boolean;
  solutionRevealed: boolean;
  misconceptionTags: string[];
  messages: ConversationMessage[];
  summary: Summary | null;
  createdAt: number;
  updatedAt: number;
}

export type EvaluationIntent =
  | "answer_attempt"
  | "show_solution"
  | "off_topic"
  | "prompt_injection";

export type EvaluationCorrectness = "correct" | "partial" | "incorrect";

export type SuggestedAction = "feedback" | "clarification" | "hint" | "redirect";

export interface AIEvaluationResult {
  intent: EvaluationIntent;
  correctness?: EvaluationCorrectness;
  suggestedAction: SuggestedAction;
  containsClue: boolean;
  misconceptionTags?: string[];
  missingOrWrongReasoning?: string | null;
  tutorResponse: string;
  summaryReason?: string | null;
}
