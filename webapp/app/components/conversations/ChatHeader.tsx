"use client";

import { MoreVertical, Phone, UserRoundCog } from "lucide-react";

import type { Conversation } from "../../lib/types";
import { Avatar } from "../common/Avatar";

interface ChatHeaderProps {
  conversation: Conversation;
  onCall?: () => void;
  /** When true, the human has taken over; the control hands the bot back. */
  botDisabled?: boolean;
  takeoverPending?: boolean;
  takeoverError?: string | null;
  onTakeOver?: () => void;
}

export function ChatHeader({
  conversation,
  onCall,
  botDisabled = false,
  takeoverPending = false,
  takeoverError = null,
  onTakeOver,
}: ChatHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-wa-divider bg-wa-panel-header px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar size="md" />
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <p className="truncate text-sm font-semibold text-wa-text sm:text-base">
            {conversation.phone}
          </p>
          <span
            className={`inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium leading-tight sm:text-xs ${
              botDisabled
                ? "border-amber-200/70 bg-amber-50/90 text-amber-950/85"
                : "border-wa-accent/30 bg-wa-accent/10 text-wa-accent"
            } ${takeoverPending ? "opacity-60" : ""}`}
          >
            {botDisabled ? "Bot is inactive" : "Bot is active"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onCall}
          className="inline-flex items-center gap-2 rounded-md border border-wa-divider bg-wa-panel px-3 py-1.5 text-xs font-medium text-wa-text transition-colors hover:bg-wa-active sm:text-sm"
        >
          <Phone className="h-4 w-4" />
          <span className="hidden sm:inline">Call</span>
        </button>
        <button
          type="button"
          onClick={onTakeOver}
          disabled={takeoverPending || !onTakeOver}
          title={takeoverError ?? undefined}
          aria-busy={takeoverPending}
          className="inline-flex items-center gap-2 rounded-md border border-wa-divider bg-wa-panel px-3 py-1.5 text-xs font-medium text-wa-text transition-colors hover:bg-wa-active disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          <UserRoundCog className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">
            {botDisabled ? "Handover" : "Take over"}
          </span>
        </button>
        <button
          type="button"
          aria-label="More options"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-wa-text-secondary transition-colors hover:bg-wa-active hover:text-wa-text"
        >
          <MoreVertical className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
