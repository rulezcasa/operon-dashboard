import type { ConversationStatus } from "../../lib/types";

interface AvatarProps {
  initials: string;
  color?: string;
  status?: ConversationStatus;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-12 w-12 text-base",
};

const statusColor: Record<ConversationStatus, string> = {
  online: "bg-emerald-400",
  away: "bg-amber-400",
  idle: "bg-zinc-500",
  offline: "bg-zinc-600",
};

export function Avatar({
  initials: _initials,
  color = "bg-wa-active",
  status,
  size = "md",
  className = "",
}: AvatarProps) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <div
        className={`flex items-center justify-center rounded-full font-semibold text-white shadow-sm ring-1 ring-black/5 ${color} ${sizeClasses[size]}`}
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
