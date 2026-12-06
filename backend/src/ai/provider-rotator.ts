import { GoogleGenAI } from "@google/genai";
import type { Env } from "../config/env.js";

export type ProviderName =
  | "gemini"
  | "cloudflare"
  | "nvidia_nim"
  | "openrouter"
  | "gpt_oss";

export interface ProviderSlot {
  id: string;
  provider: ProviderName;
  keyIndex: number;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

const DEFAULT_COOLDOWN_MS = 60_000;

function parseKeyList(raw: string): string[] {
  return raw
    .split(",")
    .map((k) => k.trim())
    .filter((k) => k.length > 0);
}

export function buildSlotsFromEnv(env: Env): ProviderSlot[] {
  const slots: ProviderSlot[] = [];

  const geminiKeys = parseKeyList(env.GEMINI_API_KEYS);
  if (geminiKeys.length === 0 && env.GEMINI_API_KEY.trim().length > 0) {
    geminiKeys.push(env.GEMINI_API_KEY.trim());
  }
  geminiKeys.forEach((apiKey, idx) => {
    slots.push({
      id: `gemini#${idx + 1}`,
      provider: "gemini",
      keyIndex: idx + 1,
      apiKey,
      model: env.GEMINI_MODEL,
    });
  });

  if (env.CLOUDFLARE_ACCOUNT_ID.trim().length > 0) {
    const accountId = env.CLOUDFLARE_ACCOUNT_ID.trim();
    parseKeyList(env.CLOUDFLARE_API_KEYS).forEach((apiKey, idx) => {
      slots.push({
        id: `cloudflare#${idx + 1}`,
        provider: "cloudflare",
        keyIndex: idx + 1,
        apiKey,
        model: env.CLOUDFLARE_MODEL,
        baseUrl: `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1/chat/completions`,
      });
    });
  }

  parseKeyList(env.NVIDIA_NIM_API_KEYS).forEach((apiKey, idx) => {
    slots.push({
      id: `nvidia_nim#${idx + 1}`,
      provider: "nvidia_nim",
      keyIndex: idx + 1,
      apiKey,
      model: env.NVIDIA_NIM_MODEL,
      baseUrl: "https://integrate.api.nvidia.com/v1/chat/completions",
    });
  });

  parseKeyList(env.OPENROUTER_API_KEYS).forEach((apiKey, idx) => {
    slots.push({
      id: `openrouter#${idx + 1}`,
      provider: "openrouter",
      keyIndex: idx + 1,
      apiKey,
      model: env.OPENROUTER_MODEL,
      baseUrl: "https://openrouter.ai/api/v1/chat/completions",
    });
  });

  if (env.GPT_OSS_BASE_URL.trim().length > 0) {
    parseKeyList(env.GPT_OSS_API_KEYS).forEach((apiKey, idx) => {
      slots.push({
        id: `gpt_oss#${idx + 1}`,
        provider: "gpt_oss",
        keyIndex: idx + 1,
        apiKey,
        model: env.GPT_OSS_MODEL,
        baseUrl: env.GPT_OSS_BASE_URL.trim(),
      });
    });
  }

  return slots;
}

export function parseRetryAfterSeconds(headerValue: string | null): number {
  if (!headerValue) return 60;
  const parsed = Number(headerValue);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.ceil(parsed);
  }
  return 60;
}

export function isRateLimitError(err: unknown): boolean {
  if (typeof err === "object" && err !== null) {
    const status = (err as { status?: unknown }).status;
    if (status === 429) return true;
  }
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes("429") || msg.toLowerCase().includes("quota");
}

export class ProviderRotator {
  private readonly slots: ProviderSlot[];
  private readonly cooldowns = new Map<string, number>();

  constructor(slots: ProviderSlot[]) {
    this.slots = slots;
  }

  getAllSlots(): readonly ProviderSlot[] {
    return this.slots;
  }

  getAvailableSlots(now: number = Date.now()): ProviderSlot[] {
    return this.slots.filter((slot) => {
      const expiresAt = this.cooldowns.get(slot.id);
      if (expiresAt === undefined) return true;
      if (now >= expiresAt) {
        this.cooldowns.delete(slot.id);
        return true;
      }
      return false;
    });
  }

  markCooldown(
    slotId: string,
    cooldownSeconds: number = DEFAULT_COOLDOWN_MS / 1000,
    now: number = Date.now()
  ): void {
    this.cooldowns.set(slotId, now + cooldownSeconds * 1000);
  }
}

const LEARN_RETRYABLE_STATUSES = new Set([401, 403, 404, 429, 500, 502, 503, 504]);

function buildContextAwareTeacherFallback(userMessage: string): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes("example") || lower.includes("deep") || lower.includes("walkthrough")) {
    return [
      "Let's walk through a concrete example step by step!",
      "",
      "Suppose we have a sorted array: `[4, 9, 15, 22, 30, 41, 55]` (indices `0..6`) and we want to find `41`.",
      "1. **Step 1:** `low = 0`, `high = 6` → `mid = floor((0 + 6) / 2) = 3`. `array[3] = 22`. Since `22 < 41`, we discard the left half and set `low = mid + 1 = 4`.",
      "2. **Step 2:** `low = 4`, `high = 6` → `mid = floor((4 + 6) / 2) = 5`. `array[5] = 41`. Match found at index `5`!",
      "",
      "Does it make sense why we set `low = mid + 1` instead of `low = mid`?",
    ].join("\n");
  }
  if (lower.includes("code") || lower.includes("pseudocode")) {
    return [
      "Here is a clean Binary Search implementation:",
      "```js",
      "function binarySearch(arr, target) {",
      "  let low = 0, high = arr.length - 1;",
      "  while (low <= high) {",
      "    const mid = Math.floor((low + high) / 2);",
      "    if (arr[mid] === target) return mid;",
      "    if (arr[mid] < target) low = mid + 1;",
      "    else high = mid - 1;",
      "  }",
      "  return -1;",
      "}",
      "```",
      "Which line would you like me to explain first?",
    ].join("\n");
  }
  return [
    "**Binary Search** is a fast way to find an item in a **sorted** list by repeatedly cutting the search space in half.",
    "",
    "Think of looking up a word in a paper dictionary: you open near the middle, see if your word comes before or after, and ignore the half you don't need.",
    "",
    "Would you like to see a step-by-step example with numbers next?",
  ].join("\n");
}

export async function generateLearningTeacherReply(
  rotator: ProviderRotator,
  systemPrompt: string,
  conversationHistory: Array<{ role: "user" | "teacher"; content: string }>,
  userMessage: string
): Promise<{ reply: string; fallbackUsed: boolean }> {
  const slots = rotator.getAvailableSlots();
  if (slots.length === 0) {
    return {
      reply: buildContextAwareTeacherFallback(userMessage),
      fallbackUsed: true,
    };
  }

  const formattedHistory = conversationHistory
    .slice(-10)
    .map((m) => `${m.role === "user" ? "Learner" : "Teacher"}: ${m.content}`)
    .join("\n");
  const promptContents = formattedHistory
    ? `${formattedHistory}\nLearner: ${userMessage}`
    : `Learner: ${userMessage}`;

  for (let i = 0; i < slots.length; i += 1) {
    const slot = slots[i];
    const nextSlot = slots[i + 1];

    try {
      let reply: string | null = null;

      if (slot.provider === "gemini") {
        const client = new GoogleGenAI({ apiKey: slot.apiKey });
        const response = await client.models.generateContent({
          model: slot.model,
          contents: promptContents,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.4,
          },
        });
        reply = response.text ?? null;
      } else {
        if (!slot.baseUrl) {
          throw new Error(`Missing baseUrl for ${slot.provider}`);
        }
        const res = await fetch(slot.baseUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${slot.apiKey}`,
          },
          body: JSON.stringify({
            model: slot.model,
            temperature: 0.4,
            messages: [
              { role: "system", content: systemPrompt },
              ...conversationHistory.slice(-10).map((m) => ({
                role: m.role === "teacher" ? "assistant" : "user",
                content: m.content,
              })),
              { role: "user", content: userMessage },
            ],
          }),
          signal: AbortSignal.timeout(12000),
        });

        if (!res.ok) {
          const retryAfter = parseRetryAfterSeconds(res.headers.get("retry-after"));
          if (res.status === 429) {
            rotator.markCooldown(slot.id, retryAfter);
          }
          if (LEARN_RETRYABLE_STATUSES.has(res.status)) {
            throw new Error(`HTTP ${res.status}`);
          }
          throw new Error(`HTTP ${res.status}`);
        }

        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string | null } }>;
        };
        reply = data.choices?.[0]?.message?.content ?? null;
      }

      if (reply && reply.trim().length > 0) {
        return { reply: reply.trim(), fallbackUsed: false };
      }
      throw new Error("Empty teacher response");
    } catch (err) {
      const nextLabel = nextSlot ? nextSlot.id : "deterministic-fallback";
      if (isRateLimitError(err)) {
        rotator.markCooldown(slot.id, 60);
        console.error(
          `[AI Rotator - Learn] ${slot.id} rate-limited (429, cooldown 60s) -> rotating to ${nextLabel}`
        );
      } else {
        const reason = err instanceof Error ? err.message : String(err);
        console.error(
          `[AI Rotator - Learn] ${slot.id} failed (${reason}) -> rotating to ${nextLabel}`
        );
      }
    }
  }

  return {
    reply: buildContextAwareTeacherFallback(userMessage),
    fallbackUsed: true,
  };
}
