import { formatMessageFooterTime } from "../../lib/chat-datetime";
import type { Message } from "../../lib/types";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isIncoming =
    message.direction === "inbound" ||
    (message.direction === undefined && message.author === "customer");
  const isOutgoing = !isIncoming;

  const isBot = message.author === "bot";
  const isAdmin = message.author === "admin";
  const showRoleBadge =
    isOutgoing &&
    message.direction === undefined &&
    (isBot || isAdmin);

  const bubbleClass = isOutgoing
    ? "bg-wa-bubble-out text-white rounded-br-[4px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]"
    : "bg-wa-bubble-in text-wa-text ring-1 ring-black/[0.06] rounded-bl-[4px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]";

  const sideClass = isOutgoing ? "items-end self-end" : "items-start self-start";

  const footerTime =
    message.time !== "—"
      ? message.time
      : formatMessageFooterTime(message.sentAt);

  return (
    <div className={`flex w-full max-w-[78%] flex-col gap-1 sm:max-w-[65%] ${sideClass}`}>
      {showRoleBadge ? (
        <div className="flex items-center gap-1.5 text-[11px] text-wa-text-secondary">
          <span className="text-wa-text-secondary">{isBot ? "bot" : "admin"}</span>
        </div>
      ) : null}
      <div className={`max-w-full rounded-2xl px-3 pt-2 pb-1.5 text-sm ${bubbleClass}`}>
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <div className="mt-0.5 flex justify-end">
          <span
            className={`text-[11px] tabular-nums ${isOutgoing ? "text-white/75" : "text-wa-text-secondary"}`}
          >
            {footerTime}
          </span>
        </div>
      </div>
    </div>
  );
}
