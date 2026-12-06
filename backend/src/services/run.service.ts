import type { TutorAIProvider } from "../ai/provider.js";
import { BINARY_SEARCH_CONCEPT_CARD } from "../domain/concept-card.js";
import { isLikelyOffTopic } from "../domain/off-topic-guard.js";
import type { RunState } from "../domain/run-state.js";
import {
  applyTurnTransition,
  createInitialRunState,
} from "../domain/state-machine.js";
import type { SessionStore } from "./session-store.js";

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export class RunService {
  constructor(
    private readonly store: SessionStore,
    private readonly aiProvider: TutorAIProvider
  ) {}

  createRun(): {
    concept: {
      id: string;
      title: string;
      topic: string;
      notes: readonly string[];
      array: readonly number[];
      target: number;
      prompt: string;
    };
    run: RunState;
  } {
    const sessionId = this.store.generateId();
    const run = createInitialRunState(sessionId);
    this.store.set(sessionId, run);
    return {
      concept: {
        id: BINARY_SEARCH_CONCEPT_CARD.id,
        title: BINARY_SEARCH_CONCEPT_CARD.title,
        topic: BINARY_SEARCH_CONCEPT_CARD.topic,
        notes: BINARY_SEARCH_CONCEPT_CARD.notes,
        array: BINARY_SEARCH_CONCEPT_CARD.array,
        target: BINARY_SEARCH_CONCEPT_CARD.target,
        prompt: BINARY_SEARCH_CONCEPT_CARD.prompt,
      },
      run,
    };
  }

  getRun(runId: string): RunState {
    const run = this.store.get(runId);
    if (!run) {
      throw new HttpError(404, "Run not found or expired.");
    }
    return run;
  }

  async submitTurn(
    runId: string,
    message: string
  ): Promise<{ run: RunState; fallbackUsed: boolean }> {
    const current = this.getRun(runId);
    if (current.status === "completed" || current.turnCount >= current.maxTurns) {
      throw new HttpError(409, "Run is already completed.");
    }

    if (message.trim() === "") {
      const updated = applyTurnTransition(current, { rawMessage: message });
      this.store.set(runId, updated);
      return { run: updated, fallbackUsed: false };
    }

    if (isLikelyOffTopic(message)) {
      const updated = applyTurnTransition(current, {
        rawMessage: message,
        aiEvaluation: {
          intent: "off_topic",
          suggestedAction: "redirect",
          containsClue: false,
          tutorResponse:
            "Warning: This AI tutor is built strictly for Binary Search and can only help you with Binary Search concepts and tracing. Please return to tracing binary search for target 31 on [3, 8, 12, 17, 23, 31, 38, 42, 56].",
        },
      });
      this.store.set(runId, updated);
      return { run: updated, fallbackUsed: false };
    }

    const evaluation = await this.aiProvider.evaluateTurn(message, current);
    const updated = applyTurnTransition(current, {
      rawMessage: message,
      aiEvaluation: evaluation,
    });
    this.store.set(runId, updated);
    return { run: updated, fallbackUsed: evaluation.fallbackUsed };
  }

  triggerShowSolution(runId: string): { run: RunState } {
    const current = this.getRun(runId);
    if (current.status === "completed" || current.turnCount >= current.maxTurns) {
      throw new HttpError(409, "Run is already completed.");
    }

    const updated = applyTurnTransition(current, {
      rawMessage: "",
      isExplicitShowSolutionButton: true,
    });
    this.store.set(runId, updated);
    return { run: updated };
  }
}
