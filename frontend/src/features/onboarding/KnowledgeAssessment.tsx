import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Compass,
  HelpCircle,
} from "lucide-react";
import { TutorMascot } from "../tutor/TutorMascot";

export type OnboardingStep = "assessment" | "confirm_practice" | "learn_choice";

interface KnowledgeAssessmentProps {
  step: OnboardingStep;
  onSelectKnow: () => void;
  onSelectLittle: () => void;
  onSelectDontKnow: () => void;
  onConfirmPractice: () => void;
  onChooseDocument: () => void;
  onChooseTeacherChat: () => void;
  onGoBack: () => void;
}

export function KnowledgeAssessment({
  step,
  onSelectKnow,
  onSelectLittle,
  onSelectDontKnow,
  onConfirmPractice,
  onChooseDocument,
  onChooseTeacherChat,
  onGoBack,
}: KnowledgeAssessmentProps) {
  if (step === "confirm_practice") {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <TutorMascot mood="idle" size="md" />
          <span className="font-mono text-xs uppercase tracking-wider text-[#737373]">
            Ready to Practice
          </span>
        </div>

        <h2 className="mt-4 text-lg font-semibold tracking-tight text-[#171717]">
          Are you ready to solve Binary Search problems and test your
          understanding?
        </h2>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.985 }}
            type="button"
            onClick={onConfirmPractice}
            className="inline-flex items-center gap-2 rounded-md bg-[#18181B] px-4 py-2 text-xs font-medium text-white hover:bg-[#27272A] transition-colors"
          >
            <span>Yes, let&apos;s practice.</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.985 }}
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Go back.</span>
          </motion.button>
        </div>
      </div>
    );
  }

  if (step === "learn_choice") {
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center gap-3">
          <TutorMascot mood="idle" size="md" />
          <h2 className="text-lg font-semibold tracking-tight text-[#171717]">
            How would you like to learn Binary Search?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <motion.button
            whileTap={{ scale: 0.985 }}
            type="button"
            onClick={onChooseDocument}
            className="flex items-start gap-3.5 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 text-left hover:border-[#18181B] transition-colors"
          >
            <BookOpen
              className="mt-0.5 h-5 w-5 shrink-0 text-[#525252]"
              strokeWidth={1.75}
            />
            <div>
              <div className="text-sm font-semibold text-[#171717]">
                Read a document and learn step by step.
              </div>
              <div className="mt-1 text-xs text-[#525252]">
                Visual walkthrough, examples, and formulas at your own pace.
              </div>
            </div>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.985 }}
            type="button"
            onClick={onChooseTeacherChat}
            className="flex items-start gap-3.5 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 text-left hover:border-[#18181B] transition-colors"
          >
            <Bot
              className="mt-0.5 h-5 w-5 shrink-0 text-[#525252]"
              strokeWidth={1.75}
            />
            <div>
              <div className="text-sm font-semibold text-[#171717]">
                Ask an AI teacher and learn through conversation.
              </div>
              <div className="mt-1 text-xs text-[#525252]">
                Interactive beginner-friendly Q&amp;A with your AI tutor.
              </div>
            </div>
          </motion.button>
        </div>

        <div>
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525252] underline decoration-[#D4D4D4] underline-offset-4 hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Go back</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center gap-3">
        <TutorMascot mood="idle" size="md" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#171717]">
            How much do you know about Binary Search?
          </h2>
          <p className="mt-0.5 text-xs text-[#525252]">
            Choose the option that best matches your current comfort level.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <motion.button
          whileTap={{ scale: 0.985 }}
          type="button"
          onClick={onSelectKnow}
          className="flex items-start gap-3.5 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 text-left hover:border-[#18181B] transition-colors"
        >
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]"
            strokeWidth={1.75}
          />
          <div>
            <div className="text-sm font-semibold text-[#171717]">
              I know Binary Search
            </div>
            <div className="mt-1 text-xs text-[#525252]">जानते हैं</div>
          </div>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.985 }}
          type="button"
          onClick={onSelectLittle}
          className="flex items-start gap-3.5 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 text-left hover:border-[#18181B] transition-colors"
        >
          <HelpCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#525252]"
            strokeWidth={1.75}
          />
          <div>
            <div className="text-sm font-semibold text-[#171717]">
              I know a little, but I&apos;m not sure
            </div>
            <div className="mt-1 text-xs text-[#525252]">
              थोड़ा-बहुत जानते हैं, लेकिन sure नहीं हैं
            </div>
          </div>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.985 }}
          type="button"
          onClick={onSelectDontKnow}
          className="flex items-start gap-3.5 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-5 text-left hover:border-[#18181B] transition-colors"
        >
          <Compass
            className="mt-0.5 h-5 w-5 shrink-0 text-[#525252]"
            strokeWidth={1.75}
          />
          <div>
            <div className="text-sm font-semibold text-[#171717]">
              I don&apos;t know Binary Search
            </div>
            <div className="mt-1 text-xs text-[#525252]">नहीं जानते हैं</div>
          </div>
        </motion.button>
      </div>
    </div>
  );
}
