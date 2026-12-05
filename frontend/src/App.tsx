import { AnswerComposer } from "./features/tutor/AnswerComposer";
import { ConceptCard } from "./features/tutor/ConceptCard";
import { Conversation } from "./features/tutor/Conversation";
import { EditorialBackground } from "./features/tutor/EditorialBackground";
import { RunProgress } from "./features/tutor/RunProgress";
import { SolutionPanel } from "./features/tutor/SolutionPanel";
import { UnderstandingSummary } from "./features/tutor/UnderstandingSummary";
import { useTutorRun } from "./features/tutor/useTutorRun";

export function App() {
  const {
    phase,
    concept,
    run,
    error,
    fallbackBanner,
    startNewRun,
    sendAnswer,
    showSolution,
  } = useTutorRun();

  return (
    <div className="relative min-h-screen text-[#171717]">
      <EditorialBackground />
      <header className="h-14 border-b border-[#E5E5E5] bg-[#FFFFFF]/90 backdrop-blur-xs">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-6">
          <h1 className="text-sm font-semibold tracking-tight text-[#171717]">
            Binary Search Tutor
          </h1>
          {run && <RunProgress run={run} />}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {fallbackBanner && (
          <div className="mb-6 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2.5 text-xs text-[#525252]">
            AI provider was temporarily unavailable; deterministic tutor fallback
            was used for evaluation.
          </div>
        )}

        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-xs text-[#171717]">
            <span>{error}</span>
            {phase === "expired" && (
              <button
                type="button"
                onClick={() => void startNewRun()}
                className="rounded-md bg-[#18181B] px-3 py-1.5 font-medium text-white hover:bg-[#27272A]"
              >
                Start New Run
              </button>
            )}
          </div>
        )}

        {phase === "initializing" && !concept && (
          <div className="py-12 text-center text-sm text-[#525252]">
            Initializing tutoring session...
          </div>
        )}

        {concept && (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ConceptCard concept={concept} />
            </div>

            <div className="flex flex-col gap-5 lg:col-span-7">
              {run && <Conversation messages={run.messages} />}

              {run && run.solutionRevealed && (
                <SolutionPanel array={concept.array} />
              )}

              {run && run.summary && (
                <UnderstandingSummary
                  summary={run.summary}
                  onStartNewRun={startNewRun}
                />
              )}

              {run && run.status === "active" && (
                <AnswerComposer
                  disabled={phase !== "ready"}
                  submitting={phase === "submitting"}
                  onSubmit={sendAnswer}
                  onShowSolution={showSolution}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
