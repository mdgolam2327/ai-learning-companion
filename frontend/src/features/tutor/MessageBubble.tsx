import type { ConversationMessage, MessageKind } from "../../types/tutor";
import { TutorMascot, type MascotMood } from "./TutorMascot";

const KIND_META: Record<
  MessageKind,
  { label: string; wrapper: string; labelColor: string }
> = {
  learner: {
    label: "You",
    wrapper: "border border-[#E5E5E5] bg-[#FFFFFF] rounded-lg px-4 py-3",
    labelColor: "text-[#171717]",
  },
  feedback: {
    label: "Tutor",
    wrapper: "border-l-2 border-[#166534] pl-4 py-1",
    labelColor: "text-[#166534]",
  },
  hint_1: {
    label: "Hint 1",
    wrapper: "border-l-2 border-[#18181B] pl-4 py-1",
    labelColor: "text-[#171717]",
  },
  hint_2: {
    label: "Hint 2",
    wrapper: "border-l-2 border-[#525252] pl-4 py-1",
    labelColor: "text-[#525252]",
  },
  clarification: {
    label: "Clarification",
    wrapper: "border-l-2 border-[#737373] pl-4 py-1",
    labelColor: "text-[#525252]",
  },
  redirect: {
    label: "Redirect",
    wrapper: "border-l-2 border-[#A3A3A3] pl-4 py-1",
    labelColor: "text-[#525252]",
  },
  solution: {
    label: "Worked Solution",
    wrapper: "border-l-2 border-[#171717] pl-4 py-1",
    labelColor: "text-[#171717]",
  },
};

interface MessageBubbleProps {
  message: ConversationMessage;
}

function getMascotMood(kind: MessageKind): MascotMood {
  if (kind === "hint_1" || kind === "hint_2") return "thinking";
  if (kind === "redirect") return "redirect";
  if (kind === "feedback") return "celebrate";
  return "idle";
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const meta = KIND_META[message.kind];
  const displayContent =
    message.content.trim() === "" ? "(empty submission)" : message.content;
  const isTutor = message.kind !== "learner";

  return (
    <div
      className={`animate-fade-slide-up flex items-start gap-3 text-sm leading-relaxed text-[#171717] ${meta.wrapper}`}
    >
      {isTutor && <TutorMascot mood={getMascotMood(message.kind)} size="sm" />}
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-3">
          <span className={`text-xs font-semibold ${meta.labelColor}`}>
            {meta.label}
          </span>
          <span className="font-mono text-[11px] text-[#737373]">
            Turn {message.turnNumber}
          </span>
        </div>
        <p className="whitespace-pre-wrap text-[#262626]">{displayContent}</p>
      </div>
    </div>
  );
}
