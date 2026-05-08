"use client";

import { useMemo, useState } from "react";

import type { Conversation } from "../../lib/types";
import { HamburgerMenu } from "../common/HamburgerMenu";
import { SearchBar } from "../common/SearchBar";
import { ConversationListItem } from "./ConversationListItem";

interface SidebarProps {
  conversations: Conversation[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function Sidebar({
  conversations,
  activeId,
  onSelect,
}: SidebarProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter((conversation) => {
      return (
        conversation.name.toLowerCase().includes(term) ||
        conversation.lastMessage.toLowerCase().includes(term) ||
        conversation.phone.toLowerCase().includes(term)
      );
    });
  }, [query, conversations]);

  return (
    <aside className="flex h-full w-full flex-col border-r border-wa-divider bg-wa-panel md:w-[340px] lg:w-[380px]">
      <header className="flex items-center justify-between gap-3 px-4 py-4">
        <HamburgerMenu />
      </header>
      <SearchBar value={query} onChange={setQuery} />
      <div className="wa-scroll min-h-0 flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-wa-text-secondary">
            No conversations match your search.
          </p>
        ) : (
          <ul className="divide-y divide-wa-divider/40">
            {filtered.map((conversation) => (
              <li key={conversation.id}>
                <ConversationListItem
                  conversation={conversation}
                  active={conversation.id === activeId}
                  onSelect={onSelect}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
