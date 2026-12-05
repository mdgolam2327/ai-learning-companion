import { useCallback, useEffect, useState } from "react";
import { ApiError, createRun, submitTurn, triggerShowSolution } from "../../lib/api";
import type { ConceptCardView, RunStateResponse } from "../../types/tutor";

export type TutorPhase =
  | "initializing"
  | "ready"
  | "submitting"
  | "completed"
  | "expired";

export interface UseTutorRunResult {
  phase: TutorPhase;
  concept: ConceptCardView | null;
  run: RunStateResponse | null;
  error: string | null;
  fallbackBanner: boolean;
  startNewRun: () => Promise<void>;
  sendAnswer: (message: string) => Promise<void>;
  showSolution: () => Promise<void>;
}

export function useTutorRun(): UseTutorRunResult {
  const [phase, setPhase] = useState<TutorPhase>("initializing");
  const [concept, setConcept] = useState<ConceptCardView | null>(null);
  const [run, setRun] = useState<RunStateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fallbackBanner, setFallbackBanner] = useState(false);

  const startNewRun = useCallback(async () => {
    setPhase("initializing");
    setError(null);
    setFallbackBanner(false);
    try {
      const res = await createRun();
      setConcept(res.concept);
      setRun(res.run);
      setPhase(res.run.status === "completed" ? "completed" : "ready");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to start a new tutoring run."
      );
      setPhase("expired");
    }
  }, []);

  useEffect(() => {
    void startNewRun();
  }, [startNewRun]);

  const sendAnswer = useCallback(
    async (message: string) => {
      if (!run || phase !== "ready") return;
      setPhase("submitting");
      setError(null);
      try {
        const res = await submitTurn(run.sessionId, message);
        setRun(res.run);
        if (res.fallbackUsed) {
          setFallbackBanner(true);
        }
        setPhase(res.run.status === "completed" ? "completed" : "ready");
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setPhase("expired");
          setError("Session expired. Start a new run to continue.");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to submit answer.");
        setPhase("ready");
      }
    },
    [run, phase]
  );

  const showSolution = useCallback(async () => {
    if (!run || phase !== "ready") return;
    setPhase("submitting");
    setError(null);
    try {
      const res = await triggerShowSolution(run.sessionId);
      setRun(res.run);
      setPhase("completed");
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setPhase("expired");
        setError("Session expired. Start a new run to continue.");
        return;
      }
      setError(err instanceof Error ? err.message : "Failed to reveal solution.");
      setPhase("ready");
    }
  }, [run, phase]);

  return {
    phase,
    concept,
    run,
    error,
    fallbackBanner,
    startNewRun,
    sendAnswer,
    showSolution,
  };
}
