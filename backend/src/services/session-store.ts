import { randomUUID } from "node:crypto";
import type { RunState } from "../domain/run-state.js";

export class SessionStore {
  private readonly store = new Map<string, RunState>();
  private readonly ttlMs: number;

  constructor(ttlMs: number = 1800000) {
    this.ttlMs = ttlMs;
  }

  generateId(): string {
    return randomUUID();
  }

  set(sessionId: string, state: RunState): void {
    this.store.set(sessionId, state);
  }

  get(sessionId: string, now: number = Date.now()): RunState | null {
    const state = this.store.get(sessionId);
    if (!state) {
      return null;
    }
    if (now - state.updatedAt > this.ttlMs) {
      this.store.delete(sessionId);
      return null;
    }
    return state;
  }

  cleanup(now: number = Date.now()): void {
    for (const [id, state] of this.store.entries()) {
      if (now - state.updatedAt > this.ttlMs) {
        this.store.delete(id);
      }
    }
  }
}
