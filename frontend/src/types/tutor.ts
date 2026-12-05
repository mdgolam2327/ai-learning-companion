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

export interface ConceptCardView {
  id: string;
  title: string;
  topic: string;
  notes: readonly string[];
  array: readonly number[];
  target: number;
  prompt: string;
}

export interface RunStateResponse {
  sessionId: string;
  conceptId: string;
  status: RunStatus;
  turnCount: number;
  maxTurns: number;
  hintCount: number;
  maxHints: number;
  clarificationUsed: boolean;
  maxClarifications: number;
  solutionRevealed: boolean;
  messages: ConversationMessage[];
  summary: Summary | null;
  createdAt: number;
  updatedAt: number;
}

export interface StartSessionResponse {
  concept: ConceptCardView;
  run: RunStateResponse;
}

export interface SubmitTurnRequest {
  message: string;
}

export interface SubmitTurnResponse {
  run: RunStateResponse;
}

export interface ShowSolutionResponse {
  run: RunStateResponse;
}
