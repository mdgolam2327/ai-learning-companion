import { randomUUID } from "node:crypto";

export interface LearnMessage {
  role: "user" | "teacher";
  content: string;
  timestamp: number;
  lessonTag?: string;
}

export interface LearnSession {
  learnSessionId: string;
  currentLesson: string;
  messages: LearnMessage[];
  createdAt: number;
  updatedAt: number;
}

export class LearnSessionStore {
  private readonly learningSessions = new Map<string, LearnSession>();

  create(startingTopic: string = "Lesson 1: What is searching?"): LearnSession {
    const now = Date.now();
    const learnSessionId = randomUUID();
    const session: LearnSession = {
      learnSessionId,
      currentLesson: startingTopic,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    this.learningSessions.set(learnSessionId, session);
    return session;
  }

  getOrHydrate(
    learnSessionId: string,
    history?: Array<{ role: "user" | "teacher"; content: string; timestamp?: number }>
  ): LearnSession {
    const existing = this.learningSessions.get(learnSessionId);
    if (existing) {
      return existing;
    }

    const now = Date.now();
    const hydrated: LearnSession = {
      learnSessionId,
      currentLesson: "Lesson 1: What is searching?",
      messages: (history ?? []).map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp ?? now,
      })),
      createdAt: now,
      updatedAt: now,
    };
    this.learningSessions.set(learnSessionId, hydrated);
    return hydrated;
  }

  appendMessage(
    learnSessionId: string,
    message: LearnMessage,
    lessonTopic?: string
  ): void {
    const session = this.learningSessions.get(learnSessionId);
    if (!session) return;
    session.messages.push(message);
    if (lessonTopic) {
      session.currentLesson = lessonTopic;
    }
    session.updatedAt = Date.now();
  }
}
