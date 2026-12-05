import { GoogleGenAI, Type } from "@google/genai";
import type { RunState } from "../domain/run-state.js";
import { AIEvaluationSchema } from "./response.schema.js";
import { buildTutorSystemPrompt } from "./tutor.prompt.js";
import {
  buildDeterministicFallback,
  mapSchemaToEvaluation,
  type EvaluatedTurnResult,
  type TutorAIProvider,
} from "./provider.js";

export interface GeminiClientLike {
  models: {
    generateContent(params: {
      model: string;
      contents: string;
      config?: Record<string, unknown>;
    }): Promise<{ text?: string | null }>;
  };
}

export class GeminiTutorProvider implements TutorAIProvider {
  private readonly client: GeminiClientLike;
  private readonly model: string;

  constructor(apiKey: string, model: string = "gemini-3.5-flash-lite", client?: GeminiClientLike) {
    this.client = client ?? new GoogleGenAI({ apiKey });
    this.model = model;
  }

  async evaluateTurn(
    learnerMessage: string,
    state: RunState
  ): Promise<EvaluatedTurnResult> {
    try {
      const historyLines = state.messages.map(
        (m) => `[Turn ${m.turnNumber} - ${m.kind}]: ${m.content}`
      );
      const historyBlock =
        historyLines.length > 0 ? historyLines.join("\n") : "None.";

      const response = await this.client.models.generateContent({
        model: this.model,
        contents: `[PREVIOUS CONVERSATION HISTORY]\n${historyBlock}\n\n[CURRENT LEARNER ATTEMPT TO EVALUATE]\n"""\n${learnerMessage}\n"""`,
        config: {
          systemInstruction: buildTutorSystemPrompt(state),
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

      const rawText = response.text?.trim();
      if (!rawText) {
        return buildDeterministicFallback(learnerMessage, state);
      }

      const json = JSON.parse(rawText) as unknown;
      const parsed = AIEvaluationSchema.safeParse(json);
      if (!parsed.success) {
        return buildDeterministicFallback(learnerMessage, state);
      }

      return {
        ...mapSchemaToEvaluation(parsed.data),
        fallbackUsed: false,
      };
    } catch (err) {
      console.error(
        "Gemini API error:",
        err instanceof Error ? err.message : err
      );
      return buildDeterministicFallback(learnerMessage, state);
    }
  }
}
