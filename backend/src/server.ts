import cors from "@fastify/cors";
import Fastify, { type FastifyInstance } from "fastify";
import { ProviderRotator } from "./ai/provider-rotator.js";
import type { TutorAIProvider } from "./ai/provider.js";
import { DomainRuleError } from "./domain/state-machine.js";
import { learnRoutes } from "./learn/learn.routes.js";
import { healthRoutes } from "./routes/health.routes.js";
import { runRoutes } from "./routes/run.routes.js";
import { HttpError, RunService } from "./services/run.service.js";
import { SessionStore } from "./services/session-store.js";

export interface BuildServerOptions {
  frontendOrigin: string;
  sessionTtlMs: number;
  aiProvider: TutorAIProvider;
  learnRotator?: ProviderRotator;
}

export async function buildServer(
  options: BuildServerOptions
): Promise<FastifyInstance> {
  const fastify = Fastify({ logger: false });

  await fastify.register(cors, {
    origin: options.frontendOrigin,
    methods: ["GET", "POST", "OPTIONS"],
  });

  fastify.setErrorHandler((error, _request, reply) => {
    if (error instanceof HttpError) {
      return reply.status(error.statusCode).send({ error: error.message });
    }
    if (error instanceof DomainRuleError) {
      return reply.status(409).send({ error: error.message });
    }
    return reply.status(500).send({ error: "Internal server error." });
  });

  const store = new SessionStore(options.sessionTtlMs);
  const runService = new RunService(store, options.aiProvider);

  await fastify.register(healthRoutes);
  await fastify.register(runRoutes, { runService });
  await fastify.register(learnRoutes, {
    rotator: options.learnRotator ?? new ProviderRotator([]),
  });

  return fastify;
}
