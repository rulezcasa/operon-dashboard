"use client";

import { MoreVertical, Phone, UserRoundCog } from "lucide-react";

import type { Conversation } from "../../lib/types";
import { Avatar } from "../common/Avatar";

interface ChatHeaderProps {
  conversation: Conversation;
  onCall?: () => void;
  onTakeOver?: () => void;
}

export function ChatHeader({
  conversation,
  onCall,
  onTakeOver,
}: ChatHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-wa-divider bg-wa-panel-header px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar
          initials={conversation.initials}
          color={conversation.avatarColor}
          size="md"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-wa-text sm:text-base">
            {conversation.phone}
          </p>
          <p className="truncate text-xs text-wa-text-secondary">
            <span className="text-wa-text-secondary">{conversation.subtitle}</span>
          </p>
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
          className="inline-flex items-center gap-2 rounded-md border border-wa-divider bg-wa-panel px-3 py-1.5 text-xs font-medium text-wa-text transition-colors hover:bg-wa-active sm:text-sm"
        >
          <UserRoundCog className="h-4 w-4" />
          <span className="hidden sm:inline">Take over</span>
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
