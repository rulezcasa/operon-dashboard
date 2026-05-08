import type { Message } from "../../lib/types";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isOutgoing = message.author !== "customer";
  const isBot = message.author === "bot";
  const isAdmin = message.author === "admin";

  const bubbleClass = isOutgoing
    ? "bg-wa-bubble-out text-white rounded-br-sm"
    : "bg-wa-bubble-in text-wa-text ring-1 ring-black/5 rounded-bl-sm";

  const sideClass = isOutgoing ? "items-end self-end" : "items-start self-start";

  return (
    <div className={`flex w-full max-w-[78%] flex-col gap-1 sm:max-w-[65%] ${sideClass}`}>
      {(isBot || isAdmin) && (
        <div className="flex items-center gap-1.5 text-[11px] text-wa-text-secondary">
          <span className="text-wa-text-secondary">{isBot ? "bot" : "admin"}</span>
        </div>
      )}
      <div
        className={`max-w-full whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm shadow-sm ${bubbleClass}`}
      >
        {message.text}
      </div>
      <span className="px-1 text-[10px] text-wa-text-secondary">
        {message.time}
      </span>
    </div>
  );
}
