import { GoogleGenAI, Type } from "@google/genai";
import type { Env } from "../config/env.js";
import type { RunState } from "../domain/run-state.js";
import { AIEvaluationSchema } from "./response.schema.js";
import { buildTutorSystemPrompt } from "./tutor.prompt.js";
import {
  buildDeterministicFallback,
  mapSchemaToEvaluation,
  type EvaluatedTurnResult,
  type TutorAIProvider,
} from "./provider.js";
import {
  buildSlotsFromEnv,
  isRateLimitError,
  parseRetryAfterSeconds,
  ProviderRotator,
  type ProviderSlot,
} from "./provider-rotator.js";

export interface GeminiClientLike {
  models: {
    generateContent(params: {
      model: string;
      contents: string;
      config?: Record<string, unknown>;
    }): Promise<{ text?: string | null }>;
  };
}

export type FetchLike = typeof fetch;

const RETRYABLE_HTTP_STATUSES = new Set([401, 403, 404, 429, 500, 502, 503, 504]);

export function stripJsonCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

class HttpStatusError extends Error {
  constructor(
    public readonly status: number,
    public readonly retryAfterSeconds: number,
    message: string
  ) {
    super(message);
    this.name = "HttpStatusError";
  }
}

export class GeminiTutorProvider implements TutorAIProvider {
  private readonly rotator: ProviderRotator;
  private readonly injectedGeminiClient?: GeminiClientLike;
  private readonly fetchImpl: FetchLike;

  constructor(
    apiKey: string,
    model: string = "gemini-3.5-flash-lite",
    client?: GeminiClientLike,
    rotator?: ProviderRotator,
    fetchImpl: FetchLike = fetch
  ) {
    this.injectedGeminiClient = client;
    this.fetchImpl = fetchImpl;
    this.rotator =
      rotator ??
      new ProviderRotator(
        apiKey.trim().length > 0
          ? [{ id: "gemini#1", provider: "gemini", keyIndex: 1, apiKey, model }]
          : []
      );
  }

  static fromEnv(
    env: Env,
    fetchImpl: FetchLike = fetch
  ): GeminiTutorProvider {
    const slots = buildSlotsFromEnv(env);
    return new GeminiTutorProvider(
      "",
      env.GEMINI_MODEL,
      undefined,
      new ProviderRotator(slots),
      fetchImpl
    );
  }

  async evaluateTurn(
    learnerMessage: string,
    state: RunState
  ): Promise<EvaluatedTurnResult> {
    const slots = this.rotator.getAvailableSlots();
    if (slots.length === 0) {
      return buildDeterministicFallback(learnerMessage, state);
    }

    const systemPrompt = buildTutorSystemPrompt(state);
    const historyLines = state.messages.map(
      (m) => `[Turn ${m.turnNumber} - ${m.kind}]: ${m.content}`
    );
    const historyBlock =
      historyLines.length > 0 ? historyLines.join("\n") : "None.";
    const userContents = `[PREVIOUS CONVERSATION HISTORY]\n${historyBlock}\n\n[CURRENT LEARNER ATTEMPT TO EVALUATE]\n"""\n${learnerMessage}\n"""`;

    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i];
      const nextSlot = slots[i + 1];

      try {
        const rawText =
          slot.provider === "gemini"
            ? await this.callGemini(slot, systemPrompt, userContents)
            : await this.callOpenAICompatible(slot, systemPrompt, userContents);

        if (!rawText) {
          throw new Error("Empty response from AI provider");
        }

        const cleaned = stripJsonCodeFences(rawText);
        const json = JSON.parse(cleaned) as unknown;
        const parsed = AIEvaluationSchema.safeParse(json);
        if (!parsed.success) {
          throw new Error("Response failed AIEvaluationSchema validation");
        }

        return {
          ...mapSchemaToEvaluation(parsed.data),
          fallbackUsed: false,
        };
      } catch (err) {
        const nextLabel = nextSlot ? nextSlot.id : "deterministic-fallback";

        if (err instanceof HttpStatusError && err.status === 429) {
          this.rotator.markCooldown(slot.id, err.retryAfterSeconds);
          console.error(
            `[AI Rotator] ${slot.id} rate-limited (429, cooldown ${err.retryAfterSeconds}s) -> rotating to ${nextLabel}`
          );
        } else if (isRateLimitError(err)) {
          this.rotator.markCooldown(slot.id, 60);
          console.error(
            `[AI Rotator] ${slot.id} rate-limited (429, cooldown 60s) -> rotating to ${nextLabel}`
          );
        } else {
          const reason = err instanceof Error ? err.message : String(err);
          console.error(
            `[AI Rotator] ${slot.id} failed (${reason}) -> rotating to ${nextLabel}`
          );
        }
      }
    }

    return buildDeterministicFallback(learnerMessage, state);
  }

  private async callGemini(
    slot: ProviderSlot,
    systemPrompt: string,
    userContents: string
  ): Promise<string | null> {
    const client =
      this.injectedGeminiClient ?? new GoogleGenAI({ apiKey: slot.apiKey });

    const response = await client.models.generateContent({
      model: slot.model,
      contents: userContents,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intent: {
              type: Type.STRING,
              enum: [
                "answer_attempt",
                "show_solution",
                "off_topic",
                "prompt_injection",
              ],
            },
            correctness: {
              type: Type.STRING,
              enum: ["correct", "partial", "incorrect", "not_applicable"],
            },
            missingConcepts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            misconceptionTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            containsClue: { type: Type.BOOLEAN },
            suggestedAction: {
              type: Type.STRING,
              enum: [
                "complete",
                "clarification",
                "hint",
                "redirect",
                "reveal_solution",
              ],
            },
            tutorResponse: { type: Type.STRING },
          },
          required: [
            "intent",
            "correctness",
            "missingConcepts",
            "misconceptionTags",
            "containsClue",
            "suggestedAction",
            "tutorResponse",
          ],
        },
        temperature: 0.2,
      },
    });

    return response.text?.trim() ?? null;
  }

  private async callOpenAICompatible(
    slot: ProviderSlot,
    systemPrompt: string,
    userContents: string
  ): Promise<string | null> {
    if (!slot.baseUrl) {
      throw new Error(`Missing baseUrl for provider ${slot.provider}`);
    }

    const res = await this.fetchImpl(slot.baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${slot.apiKey}`,
      },
      body: JSON.stringify({
        model: slot.model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContents },
        ],
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      const retryAfter = parseRetryAfterSeconds(res.headers.get("retry-after"));
      if (RETRYABLE_HTTP_STATUSES.has(res.status)) {
        throw new HttpStatusError(
          res.status,
          retryAfter,
          `HTTP ${res.status}`
        );
      }
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() ?? null;
  }
}
