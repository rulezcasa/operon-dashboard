"use client";

import { useEffect, useRef } from "react";

import type { StreamPayload } from "../lib/chat-api";
import { automationStreamingUrl } from "../lib/env";

/**
 * SSE only — `EventSource` against the automation streaming host (not the dashboard REST API).
 * URLs come from `lib/env.ts`: same base as the automation API (`getAutomationApiBaseUrl()`).
 *
 * - `/stream/all` — sidebar (`chat_events:all` on the automation host)
 * - `/stream/{chatId}` — open chat thread (`chat_events:{chat_id}`)
 */
export function useAutomationSse(
  activeChatId: string | null,
  onStreamAll: (payload: StreamPayload) => void,
  onStreamChat: (payload: StreamPayload) => void,
) {
  const onAllRef = useRef(onStreamAll);
  const onChatRef = useRef(onStreamChat);
  onAllRef.current = onStreamAll;
  onChatRef.current = onStreamChat;

  useEffect(() => {
    const es = new EventSource(automationStreamingUrl("/stream/all"));

    es.onmessage = (ev) => {
      try {
        const payload = JSON.parse(ev.data) as StreamPayload;
        onAllRef.current(payload);
      } catch {
        /* ignore non-json */
      }
    };

    es.onerror = () => {
      /* browser will retry; optional: es.close() + backoff */
    };

    return () => {
      es.close();
    };
  }, []);

  useEffect(() => {
    if (!activeChatId) return;

    const es = new EventSource(
      automationStreamingUrl(`/stream/${encodeURIComponent(activeChatId)}`),
    );

    es.onmessage = (ev) => {
      try {
        const payload = JSON.parse(ev.data) as StreamPayload;
        onChatRef.current(payload);
      } catch {
        /* ignore */
      }
    };

    return () => {
      es.close();
    };
  }, [activeChatId]);
}
