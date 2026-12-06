import { describe, expect, it } from "vitest";
import {
  GeminiTutorProvider,
  stripJsonCodeFences,
} from "../src/ai/gemini.provider.js";
import {
  buildSlotsFromEnv,
  ProviderRotator,
} from "../src/ai/provider-rotator.js";
import { loadEnv } from "../src/config/env.js";
import { createInitialRunState } from "../src/domain/state-machine.js";

describe("ProviderRotator & Multi-Provider Failover", () => {
  it("builds ordered slots from env and skips unset providers", () => {
    const env = loadEnv({
      GEMINI_API_KEYS: "g-1, g-2",
      CLOUDFLARE_ACCOUNT_ID: "cf-acc",
      CLOUDFLARE_API_KEYS: "cf-1",
      OPENROUTER_API_KEYS: "o-1",
    });

    const slots = buildSlotsFromEnv(env);
    expect(slots.map((s) => s.id)).toEqual([
      "gemini#1",
      "gemini#2",
      "cloudflare#1",
      "openrouter#1",
    ]);
  });

  it("rotates from rate-limited Gemini to Cloudflare and skips cooled-down Gemini", async () => {
    const env = loadEnv({
      GEMINI_API_KEY: "g-1",
      CLOUDFLARE_ACCOUNT_ID: "cf-acc",
      CLOUDFLARE_API_KEYS: "cf-1",
    });
    const rotator = new ProviderRotator(buildSlotsFromEnv(env));

    let geminiCalls = 0;
    const failingGeminiClient = {
      models: {
        async generateContent() {
          geminiCalls += 1;
          throw new Error("429 Too Many Requests");
        },
      },
    };

    let fetchCalls = 0;
    const mockFetch: typeof fetch = async () => {
      fetchCalls += 1;
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  '```json\n{"intent":"answer_attempt","correctness":"partial","missingConcepts":["iteration 2"],"misconceptionTags":["boundary-update"],"containsClue":true,"suggestedAction":"hint","tutorResponse":"Check low = mid + 1."}\n```',
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    };

    const provider = new GeminiTutorProvider(
      "",
      env.GEMINI_MODEL,
      failingGeminiClient,
      rotator,
      mockFetch
    );

    const state = createInitialRunState("sess-rot-1", 1000);
    const first = await provider.evaluateTurn("mid=4 is 23", state);
    expect(first.fallbackUsed).toBe(false);
    expect(first.correctness).toBe("partial");
    expect(geminiCalls).toBe(1);
    expect(fetchCalls).toBe(1);

    // Second call should skip cooled-down gemini#1 and go straight to cerebras#1
    const second = await provider.evaluateTurn("mid=4 is 23", state);
    expect(second.fallbackUsed).toBe(false);
    expect(geminiCalls).toBe(1);
    expect(fetchCalls).toBe(2);
  });

  it("strips markdown code fences cleanly", () => {
    const raw = '```json\n{"ok":true}\n```';
    expect(stripJsonCodeFences(raw)).toBe('{"ok":true}');
  });
});
