import type { ConversationMessage } from "../../types/tutor";
import { MessageBubble } from "./MessageBubble";

interface ConversationProps {
  messages: ConversationMessage[];
}

export function Conversation({ messages }: ConversationProps) {
  if (messages.length === 0) {
    return (
      <div className="rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-6 text-sm text-[#525252]">
        Write your step-by-step binary search trace below to begin. You have up
        to 3 turns.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
    </div>
  );
}
