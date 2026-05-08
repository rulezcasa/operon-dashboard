"use client";

import type { Conversation } from "../../lib/types";
import { Avatar } from "../common/Avatar";

interface ConversationListItemProps {
  conversation: Conversation;
  active?: boolean;
  onSelect: (id: string) => void;
}

export function ConversationListItem({
  conversation,
  active = false,
  onSelect,
}: ConversationListItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(conversation.id)}
      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors border-l-2 ${
        active
          ? "bg-wa-active border-wa-accent"
          : "border-transparent hover:bg-wa-panel-hover"
      }`}
    >
      <Avatar
        initials={conversation.initials}
        color={conversation.avatarColor}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-wa-text">
            {conversation.phone}
          </span>
          <span className="shrink-0 text-[11px] text-wa-text-secondary">
            {conversation.lastMessageAt}
          </span>
        </div>
        <p className="mt-0.5 truncate text-[13px] text-wa-text-secondary">
          {conversation.lastMessage}
        </p>
      </div>
    </button>
  );
}
