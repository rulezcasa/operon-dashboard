"use client";

import { useMemo, useState } from "react";

import { ChatWindow } from "../components/conversations/ChatWindow";
import { Sidebar } from "../components/conversations/Sidebar";
import { conversations, messagesByConversation } from "../lib/mock-data";
import type { Message } from "../lib/types";

export default function ConversationsRoute() {
  const [activeId, setActiveId] = useState<string>("ak-arjun");
  const [drafts, setDrafts] = useState<Record<string, Message[]>>({});
  const [paneOpen, setPaneOpen] = useState(true);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeId) ?? null,
    [activeId],
  );

  const activeMessages = useMemo(() => {
    const base = messagesByConversation[activeId] ?? [];
    const extra = drafts[activeId] ?? [];
    return [...base, ...extra];
  }, [activeId, drafts]);

  function handleSelect(id: string) {
    setActiveId(id);
    setPaneOpen(true);
  }

  function handleSend(text: string) {
    const stamp = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
    const message: Message = {
      id: `${activeId}-draft-${Date.now()}`,
      author: "admin",
      authorLabel: "you (admin)",
      text,
      time: stamp,
    };
    setDrafts((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] ?? []), message],
    }));
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-wa-bg text-wa-text">
      <div
        className={`${
          paneOpen ? "hidden md:flex" : "flex"
        } h-full w-full md:w-auto`}
      >
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelect={handleSelect}
        />
      </div>

      <div
        className={`${
          paneOpen ? "flex" : "hidden md:flex"
        } h-full min-w-0 flex-1`}
      >
        <ChatWindow
          conversation={activeConversation}
          messages={activeMessages}
          onBack={() => setPaneOpen(false)}
          onSend={handleSend}
        />
      </div>
    </div>
  );
}
