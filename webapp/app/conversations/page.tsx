"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { ChatWindow } from "../components/conversations/ChatWindow";
import { Sidebar } from "../components/conversations/Sidebar";
import { useAutomationSse } from "../hooks/useAutomationSse";
import {
  apiChatToConversation,
  directionFromApiType,
  fetchChats,
  fetchMessages,
  mapMessageType,
  mergeFetchedWithLiveTail,
  postDashboardSendMessage,
  postTakeover,
  type StreamPayload,
} from "../lib/chat-api";
import { getDashboardApiBaseUrl } from "../lib/env";
import type { Conversation, Message } from "../lib/types";

export default function ConversationsRoute() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [messagesByChat, setMessagesByChat] = useState<Record<string, Message[]>>({});
  const [paneOpen, setPaneOpen] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [botDisabled, setBotDisabled] = useState(false);
  const [takeoverPending, setTakeoverPending] = useState(false);
  const [takeoverError, setTakeoverError] = useState<string | null>(null);
  const [sendPending, setSendPending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rows = await fetchChats();
        if (cancelled) return;
        setConversations(rows.map(apiChatToConversation));
        setLoadError(null);
        setActiveId((prev) => {
          if (prev && rows.some((r) => r.chat_id === prev)) return prev;
          return rows[0]?.chat_id ?? "";
        });
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : "Failed to load chats");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    (async () => {
      try {
        const msgs = await fetchMessages(activeId);
        if (cancelled) return;
        setMessagesByChat((prev) => ({
          ...prev,
          [activeId]: mergeFetchedWithLiveTail(msgs, prev[activeId]),
        }));
      } catch {
        /* leave messages empty if history fails */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  useEffect(() => {
    setSendError(null);
  }, [activeId]);

  /** Sidebar only — Redis `chat_events:all` via GET `/stream/all`. */
  const handleStreamAll = useCallback((payload: StreamPayload) => {
    const preview =
      payload.message.length > 80
        ? `${payload.message.slice(0, 80)}…`
        : payload.message;
    setConversations((prev) => {
      const idx = prev.findIndex((c) => c.id === payload.chat_id);
      if (idx >= 0) {
        const cur = prev[idx]!;
        const updated: Conversation = {
          ...cur,
          lastMessage: preview,
          lastMessageAt: "just now",
          subtitle: preview || cur.subtitle,
        };
        const without = [...prev.slice(0, idx), ...prev.slice(idx + 1)];
        return [updated, ...without];
      }
      const created = apiChatToConversation({
        chat_id: payload.chat_id,
        phone: payload.phone,
        latest_timestamp: new Date().toISOString(),
        last_message_preview: preview,
      });
      return [created, ...prev];
    });
  }, []);

  /** Active chat pane only — Redis `chat_events:{chat_id}` via GET `/stream/{chat_id}`. */
  const handleStreamChat = useCallback(
    (payload: StreamPayload) => {
      if (payload.chat_id !== activeId) return;
      const now = new Date();
      const stamp = now.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      });
      const msg: Message = {
        id: `sse-${payload.chat_id}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        author: mapMessageType(payload.type),
        text: payload.message,
        time: stamp,
        sentAt: now.toISOString(),
        direction: directionFromApiType(payload.type),
      };
      setMessagesByChat((prev) => ({
        ...prev,
        [payload.chat_id]: [...(prev[payload.chat_id] ?? []), msg],
      }));
    },
    [activeId],
  );

  useAutomationSse(activeId || null, handleStreamAll, handleStreamChat);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  );

  const activeMessages = useMemo(() => {
    return messagesByChat[activeId] ?? [];
  }, [activeId, messagesByChat]);

  function handleSelect(id: string) {
    setActiveId(id);
    setPaneOpen(true);
  }

  const handleTakeover = useCallback(async () => {
    const next = !botDisabled;
    setTakeoverPending(true);
    setTakeoverError(null);
    try {
      const res = await postTakeover(next);
      setBotDisabled(res.bot_disabled);
    } catch (e) {
      setTakeoverError(e instanceof Error ? e.message : "Takeover failed");
    } finally {
      setTakeoverPending(false);
    }
  }, [botDisabled]);

  const handleSend = useCallback(
    async (text: string) => {
      const conv = conversations.find((c) => c.id === activeId);
      if (!conv?.phone || !activeId) return;
      setSendError(null);
      setSendPending(true);
      try {
        await postDashboardSendMessage({
          phone: conv.phone,
          chat_id: activeId,
          message: text,
        });
      } catch (e) {
        setSendError(e instanceof Error ? e.message : "Failed to send");
      } finally {
        setSendPending(false);
      }
    },
    [activeId, conversations],
  );

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-wa-bg text-wa-text">
      {loadError ? (
        <div className="shrink-0 border-b border-wa-divider bg-amber-950/40 px-4 py-2 text-center text-xs text-amber-100">
          {loadError}
          <span className="text-amber-200/80">
            {" "}
            — dashboard API base is {getDashboardApiBaseUrl()} (set NEXT_PUBLIC_DASHBOARD_API_BASE_URL
            to override; defaults live in app/lib/env.ts).
          </span>
        </div>
      ) : null}
      <div className="flex min-h-0 flex-1 overflow-hidden">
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
            sendPending={sendPending}
            sendError={sendError}
            botDisabled={botDisabled}
            takeoverPending={takeoverPending}
            takeoverError={takeoverError}
            onTakeOver={handleTakeover}
          />
        </div>
      </div>
    </div>
  );
}
