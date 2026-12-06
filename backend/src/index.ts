import { resolve } from "node:path";
import { GeminiTutorProvider } from "./ai/gemini.provider.js";
import { buildSlotsFromEnv, ProviderRotator } from "./ai/provider-rotator.js";
import { loadEnv } from "./config/env.js";
import { buildServer } from "./server.js";

try {
  process.loadEnvFile(resolve(process.cwd(), "../.env"));
} catch {
  // Ignore if root .env is absent (e.g. environment variables provided directly)
}

async function main(): Promise<void> {
  const env = loadEnv();
  const aiProvider = GeminiTutorProvider.fromEnv(env);
  const learnRotator = new ProviderRotator(buildSlotsFromEnv(env));
  const server = await buildServer({
    frontendOrigin: env.FRONTEND_ORIGIN,
    sessionTtlMs: env.SESSION_TTL_MS,
    aiProvider,
    learnRotator,
  });

  await server.listen({
    host: "0.0.0.0",
    port: env.PORT,
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err instanceof Error ? err.message : err);
  process.exit(1);
});
