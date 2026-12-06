import { AnimatePresence, motion } from "framer-motion";
import Lenis from "lenis";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { LearningChatPage } from "./features/learn/LearningChatPage";
import { LearningDocumentPage } from "./features/learn/LearningDocumentPage";
import { KnowledgeAssessment } from "./features/onboarding/KnowledgeAssessment";
import { AnswerComposer } from "./features/tutor/AnswerComposer";
import { ConceptCard } from "./features/tutor/ConceptCard";
import { Conversation } from "./features/tutor/Conversation";
import { EditorialBackground } from "./features/tutor/EditorialBackground";
import { RunProgress } from "./features/tutor/RunProgress";
import { SolutionPanel } from "./features/tutor/SolutionPanel";
import { UnderstandingSummary } from "./features/tutor/UnderstandingSummary";
import { useTutorRun } from "./features/tutor/useTutorRun";

type AppView =
  | "assessment"
  | "confirm_practice"
  | "learn_choice"
  | "practice"
  | "document"
  | "teacher_chat";

const STORAGE_KEY = "bs_tutor_active_view";

function loadInitialView(): AppView {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (
      saved === "assessment" ||
      saved === "confirm_practice" ||
      saved === "learn_choice" ||
      saved === "practice" ||
      saved === "document" ||
      saved === "teacher_chat"
    ) {
      return saved;
    }
  } catch {
    // Ignore sessionStorage access errors
  }
  return "assessment";
}

export function App() {
  const [view, setView] = useState<AppView>(loadInitialView);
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

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, view);
    } catch {
      // Ignore sessionStorage write errors
    }
  }, [view]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative min-h-screen text-[#171717]">
      <EditorialBackground />
      <header className="h-14 border-b border-[#E5E5E5] bg-[#FFFFFF]/90 backdrop-blur-xs">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-4">
            <h1 className="text-sm font-semibold tracking-tight text-[#171717]">
              Binary Search Tutor
            </h1>
            {view !== "assessment" && (
              <button
                type="button"
                onClick={() => setView("assessment")}
                className="inline-flex items-center gap-1.5 text-xs text-[#737373] underline decoration-[#D4D4D4] underline-offset-4 hover:text-[#171717] transition-colors"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                <span>Change Learning Path / Start Over</span>
              </button>
            )}
          </div>
          {view === "practice" && run && <RunProgress run={run} />}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
        {(view === "assessment" ||
          view === "confirm_practice" ||
          view === "learn_choice") && (
          <KnowledgeAssessment
            step={view}
            onSelectKnow={() => setView("confirm_practice")}
            onSelectLittle={() => setView("document")}
            onSelectDontKnow={() => setView("learn_choice")}
            onConfirmPractice={() => setView("practice")}
            onChooseDocument={() => setView("document")}
            onChooseTeacherChat={() => setView("teacher_chat")}
            onGoBack={() => setView("assessment")}
          />
        )}

        {view === "document" && (
          <LearningDocumentPage
            onGoBack={() => setView("assessment")}
            onGoToPractice={() => setView("practice")}
            onGoToTeacherChat={() => setView("teacher_chat")}
          />
        )}

        {view === "teacher_chat" && (
          <LearningChatPage
            onGoToPractice={() => setView("practice")}
            onGoToDocument={() => setView("document")}
          />
        )}

        {view === "practice" && (
          <>
            {fallbackBanner && (
              <div className="mb-6 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2.5 text-xs text-[#525252]">
                AI provider was temporarily unavailable; deterministic tutor
                fallback was used for evaluation.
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
          </>
        )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
