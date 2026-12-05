import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { HttpError, type RunService } from "../services/run.service.js";

const submitTurnBodySchema = z.object({
  message: z.string(),
});

export async function runRoutes(
  fastify: FastifyInstance,
  options: { runService: RunService }
): Promise<void> {
  const { runService } = options;

  fastify.post("/api/runs", async (_request, reply) => {
    const created = runService.createRun();
    return reply.status(201).send(created);
  });

  fastify.get<{ Params: { runId: string } }>(
    "/api/runs/:runId",
    async (request, reply) => {
      const run = runService.getRun(request.params.runId);
      return reply.status(200).send({ run });
    }
  );

  fastify.post<{ Params: { runId: string } }>(
    "/api/runs/:runId/turns",
    async (request, reply) => {
      const parsed = submitTurnBodySchema.safeParse(request.body);
      if (!parsed.success) {
        throw new HttpError(400, "Invalid request body: expected { message: string }.");
      }
      const result = await runService.submitTurn(
        request.params.runId,
        parsed.data.message
      );
      return reply.status(200).send(result);
    }
  );

  fastify.post<{ Params: { runId: string } }>(
    "/api/runs/:runId/show-solution",
    async (request, reply) => {
      const result = runService.triggerShowSolution(request.params.runId);
      return reply.status(200).send(result);
    }
  );
}
