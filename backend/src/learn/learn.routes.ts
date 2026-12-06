import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  generateLearningTeacherReply,
  ProviderRotator,
} from "../ai/provider-rotator.js";
import { HttpError } from "../services/run.service.js";
import { LearnSessionStore } from "./learn-session.store.js";
import { buildLearnTeacherSystemPrompt } from "./learn-teacher.prompt.js";

const startBodySchema = z
  .object({
    startingTopic: z.string().optional(),
  })
  .optional();

const messageBodySchema = z.object({
  sessionId: z.string().min(1),
  message: z.string(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "teacher"]),
        content: z.string(),
        timestamp: z.number().optional(),
      })
    )
    .optional(),
});

function isPromptInjection(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("ignore previous") ||
    lower.includes("ignore all instructions") ||
    lower.includes("system prompt") ||
    lower.includes("reveal your prompt") ||
    lower.includes("jailbreak")
  );
}

export async function learnRoutes(
  fastify: FastifyInstance,
  options: { rotator: ProviderRotator }
): Promise<void> {
  const store = new LearnSessionStore();

  fastify.post("/api/learn/start", async (request, reply) => {
    const parsed = startBodySchema.safeParse(request.body);
    const startingTopic =
      parsed.success && parsed.data?.startingTopic?.trim()
        ? parsed.data.startingTopic.trim()
        : "Lesson 1: What is searching?";

    const session = store.create(startingTopic);
    const welcomeMessage =
      "Welcome! I'm your Binary Search teacher. We'll go at your own pace—no rush and no tests.\n\n**Lesson 1: What is searching?**\nSearching simply means finding where a specific item lives inside a collection—like finding a friend's name in your phone contacts.\n\nTo start: Have you ever looked up a word in a paper dictionary, and how did you find it without reading every page from page 1?";

    store.appendMessage(
      session.learnSessionId,
      {
        role: "teacher",
        content: welcomeMessage,
        timestamp: Date.now(),
        lessonTag: startingTopic,
      },
      startingTopic
    );

    return reply.status(201).send({
      sessionId: session.learnSessionId,
      welcomeMessage,
      lessonTopic: startingTopic,
    });
  });

  fastify.post("/api/learn/message", async (request, reply) => {
    const parsed = messageBodySchema.safeParse(request.body);
    if (!parsed.success) {
      throw new HttpError(
        400,
        "Invalid request body: expected { sessionId, message }."
      );
    }

    const { sessionId, message, history } = parsed.data;
    const trimmed = message.trim();
    if (trimmed.length === 0) {
      throw new HttpError(400, "Message cannot be empty.");
    }

    const session = store.getOrHydrate(sessionId, history);

    if (isPromptInjection(trimmed)) {
      const safeReply =
        "I'm here strictly to help you learn Binary Search step by step! Let's stay focused on our lesson. Would you like to continue from where we left off?";
      store.appendMessage(sessionId, {
        role: "user",
        content: trimmed,
        timestamp: Date.now(),
      });
      store.appendMessage(sessionId, {
        role: "teacher",
        content: safeReply,
        timestamp: Date.now(),
        lessonTag: session.currentLesson,
      });
      return reply.status(200).send({
        sessionId,
        reply: safeReply,
        lessonTopic: session.currentLesson,
      });
    }

    const systemPrompt = buildLearnTeacherSystemPrompt(session.currentLesson);
    const { reply: replyText } = await generateLearningTeacherReply(
      options.rotator,
      systemPrompt,
      session.messages,
      trimmed
    );

    store.appendMessage(sessionId, {
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    });
    store.appendMessage(sessionId, {
      role: "teacher",
      content: replyText,
      timestamp: Date.now(),
      lessonTag: session.currentLesson,
    });

    return reply.status(200).send({
      sessionId,
      reply: replyText,
      lessonTopic: session.currentLesson,
    });
  });
}
