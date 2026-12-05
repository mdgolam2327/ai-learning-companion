import { describe, expect, it } from "vitest";
import {
  GeminiTutorProvider,
  type GeminiClientLike,
} from "../src/ai/gemini.provider.js";
import { createInitialRunState } from "../src/domain/state-machine.js";

function makeMockClient(
  handler: () => Promise<{ text?: string | null }>
): GeminiClientLike {
  return {
    models: {
      generateContent: handler,
    },
  };
}

describe("GeminiTutorProvider", () => {
  it("parses valid structured JSON from Gemini", async () => {
    const client = makeMockClient(async () => ({
      text: JSON.stringify({
        intent: "answer_attempt",
        correctness: "partial",
        missingConcepts: ["iteration 2"],
        misconceptionTags: ["boundary-update"],
        containsClue: true,
        suggestedAction: "hint",
        tutorResponse: "Since 23 < 31, how should low update?",
      }),
    }));

    const provider = new GeminiTutorProvider("test-key", "gemini-3.5-flash-lite", client);
    const state = createInitialRunState("sess-ai-1", 1000);
    const result = await provider.evaluateTurn("mid=4 is 23", state);

    expect(result.fallbackUsed).toBe(false);
    expect(result.intent).toBe("answer_attempt");
    expect(result.correctness).toBe("partial");
    expect(result.containsClue).toBe(true);
    expect(result.suggestedAction).toBe("hint");
    expect(result.tutorResponse).toContain("23 < 31");
  });

  it("recovers gracefully on malformed JSON with deterministic fallback", async () => {
    const client = makeMockClient(async () => ({
      text: "{not valid json",
    }));

    const provider = new GeminiTutorProvider("test-key", "gemini-3.5-flash-lite", client);
    const state = createInitialRunState("sess-ai-2", 1000);
    const result = await provider.evaluateTurn("index 4", state);

    expect(result.fallbackUsed).toBe(true);
    expect(result.intent).toBe("answer_attempt");
    expect(result.correctness).toBe("incorrect");
    expect(result.tutorResponse).toContain("low = 0 and high = 8");
  });

  it("falls back deterministically when Gemini throws a network/quota error", async () => {
    const client = makeMockClient(async () => {
      throw new Error("429 Quota exceeded");
    });

    const provider = new GeminiTutorProvider("test-key", "gemini-3.5-flash-lite", client);
    const state = createInitialRunState("sess-ai-3", 1000);
    const result = await provider.evaluateTurn("Show me the answer", state);

    expect(result.fallbackUsed).toBe(true);
    expect(result.intent).toBe("show_solution");
  });
});
