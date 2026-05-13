"use client";

import { ChevronDown } from "lucide-react";
import { Fragment, useCallback, useLayoutEffect, useRef, useState } from "react";

import { formatDatePillLabel, localDayKeyFromIso } from "../../lib/chat-datetime";
import type { Message } from "../../lib/types";
import { MessageBubble } from "./MessageBubble";

const NEAR_BOTTOM_PX = 80;

interface MessageListProps {
  messages: Message[];
  /** Resets scroll + “new below” state when switching chats */
  scrollKey: string;
}

function DatePill({ label }: { label: string }) {
  return (
    <div className="flex w-full shrink-0 justify-center py-1">
      <span className="rounded-lg bg-wa-divider/95 px-2.5 py-1 text-[11.5px] font-medium text-wa-text-secondary shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] ring-1 ring-black/[0.05]">
        {label}
      </span>
    </div>
  );
}

export function MessageList({ messages, scrollKey }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const prevScrollKeyRef = useRef<string | null>(null);
  const prevLastMessageIdRef = useRef<string>("");
  const [showNewBelow, setShowNewBelow] = useState(false);

  const updateStickFromScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    const near = dist <= NEAR_BOTTOM_PX;
    stickToBottomRef.current = near;
    if (near) setShowNewBelow(false);
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    stickToBottomRef.current = true;
    setShowNewBelow(false);
  }, []);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const chatSwitched = prevScrollKeyRef.current !== scrollKey;
    if (chatSwitched) {
      prevScrollKeyRef.current = scrollKey;
      prevLastMessageIdRef.current = "";
      stickToBottomRef.current = true;
      setShowNewBelow(false);
      el.scrollTop = el.scrollHeight;
      prevLastMessageIdRef.current = messages.at(-1)?.id ?? "";
      return;
    }

    const lastId = messages.at(-1)?.id ?? "";
    const prevLast = prevLastMessageIdRef.current;

    if (stickToBottomRef.current) {
      el.scrollTop = el.scrollHeight;
      setShowNewBelow(false);
    } else if (prevLast !== "" && lastId !== "" && lastId !== prevLast) {
      setShowNewBelow(true);
    }

    prevLastMessageIdRef.current = lastId;
  }, [messages, scrollKey]);

  let lastDayKey = "";

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        onScroll={updateStickFromScroll}
        className="wa-chat-backdrop wa-scroll h-full overflow-y-auto px-4 py-4 sm:px-6"
      >
        <div className="flex w-full min-w-0 flex-col gap-3">
          {messages.length === 0 ? (
            <p className="mt-12 text-center text-sm text-wa-text-secondary">
              No messages yet in this conversation.
            </p>
          ) : (
            messages.map((message) => {
              const dayKey = message.sentAt ? localDayKeyFromIso(message.sentAt) : "";
              const showDatePill = Boolean(dayKey && message.sentAt && dayKey !== lastDayKey);
              if (dayKey) lastDayKey = dayKey;

              return (
                <Fragment key={message.id}>
                  {showDatePill && message.sentAt ? (
                    <DatePill label={formatDatePillLabel(message.sentAt)} />
                  ) : null}
                  <MessageBubble message={message} />
                </Fragment>
              );
            })
          )}
        </div>
      </div>

      {showNewBelow ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <button
            type="button"
            aria-label="Scroll to new messages"
            onClick={() => scrollToBottom("smooth")}
            className="pointer-events-auto flex items-center gap-1 rounded-full border border-wa-divider bg-wa-panel px-3 py-1.5 text-xs font-medium text-wa-text shadow-[0_2px_8px_rgba(11,20,26,0.15)] ring-1 ring-black/[0.04] transition-colors hover:bg-wa-panel-hover"
          >
            <ChevronDown className="h-4 w-4 shrink-0 text-wa-accent" aria-hidden />
            New messages
          </button>
        </div>
      ) : null}
    </div>
  );
}
