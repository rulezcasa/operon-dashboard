import type { ConversationStatus } from "../../lib/types";

/** Shared customer placeholder for all chats (`public/pfp.jpeg`). */
const PROFILE_PIC_SRC = "/pfp.jpeg";

interface AvatarProps {
  status?: ConversationStatus;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-12 w-12",
};

const statusColor: Record<ConversationStatus, string> = {
  online: "bg-emerald-400",
  away: "bg-amber-400",
  idle: "bg-zinc-500",
  offline: "bg-zinc-600",
};

export function Avatar({
  status,
  size = "md",
  className = "",
}: AvatarProps) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <img
        src={PROFILE_PIC_SRC}
        alt=""
        className={`rounded-full object-cover shadow-sm ring-1 ring-black/5 ${sizeClasses[size]}`}
      />
      {status ? (
        <span
          className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-wa-panel ${statusColor[status]}`}
          aria-label={status}
        />
      ) : null}
    </div>
  );
}
