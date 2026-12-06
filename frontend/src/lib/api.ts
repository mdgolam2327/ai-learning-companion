import type {
  ShowSolutionResponse,
  StartSessionResponse,
  SubmitTurnResponse,
} from "../types/tutor";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ??
  "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
  };

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.error ?? `Request failed with status ${response.status}`
    );
  }

  return data as T;
}

export function createRun(): Promise<StartSessionResponse> {
  return requestJson<StartSessionResponse>("/api/runs", {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function submitTurn(
  runId: string,
  message: string
): Promise<SubmitTurnResponse & { fallbackUsed?: boolean }> {
  return requestJson<SubmitTurnResponse & { fallbackUsed?: boolean }>(
    `/api/runs/${encodeURIComponent(runId)}/turns`,
    {
      method: "POST",
      body: JSON.stringify({ message }),
    }
  );
}

export function triggerShowSolution(
  runId: string
): Promise<ShowSolutionResponse> {
  return requestJson<ShowSolutionResponse>(
    `/api/runs/${encodeURIComponent(runId)}/show-solution`,
    {
      method: "POST",
      body: JSON.stringify({}),
    }
  );
}

export interface LearnStartResponse {
  sessionId: string;
  welcomeMessage: string;
  lessonTopic: string;
}

export interface LearnMessageResponse {
  sessionId: string;
  reply: string;
  lessonTopic: string;
}

export function startLearnSession(
  startingTopic?: string
): Promise<LearnStartResponse> {
  return requestJson<LearnStartResponse>("/api/learn/start", {
    method: "POST",
    body: JSON.stringify(startingTopic ? { startingTopic } : {}),
  });
}

export function sendLearnMessage(
  sessionId: string,
  message: string,
  history?: Array<{ role: "user" | "teacher"; content: string; timestamp?: number }>
): Promise<LearnMessageResponse> {
  return requestJson<LearnMessageResponse>("/api/learn/message", {
    method: "POST",
    body: JSON.stringify({ sessionId, message, history }),
  });
}
