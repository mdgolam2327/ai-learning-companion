import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  FRONTEND_ORIGIN: z.string().url().default("http://localhost:5173"),
  GEMINI_API_KEY: z.string().default(""),
  GEMINI_API_KEYS: z.string().default(""),
  GEMINI_MODEL: z.string().min(1).default("gemini-3.5-flash-lite"),
  CLOUDFLARE_ACCOUNT_ID: z.string().default(""),
  CLOUDFLARE_API_KEYS: z.string().default(""),
  CLOUDFLARE_MODEL: z.string().min(1).default("@cf/meta/llama-3.3-70b-instruct-fp8-fast"),
  NVIDIA_NIM_API_KEYS: z.string().default(""),
  NVIDIA_NIM_MODEL: z.string().min(1).default("nemotron-3.5-rerank-1b"),
  OPENROUTER_API_KEYS: z.string().default(""),
  OPENROUTER_MODEL: z.string().min(1).default("openai/gpt-oss-120b"),
  GPT_OSS_API_KEYS: z.string().default(""),
  GPT_OSS_BASE_URL: z.string().default(""),
  GPT_OSS_MODEL: z.string().min(1).default("gpt-oss-120b"),
  SESSION_TTL_MS: z.coerce.number().int().positive().default(1800000),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(raw: NodeJS.ProcessEnv = process.env): Env {
  return envSchema.parse(raw);
}
