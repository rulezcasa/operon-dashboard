"use client";

import { ArrowLeft } from "lucide-react";

import type { Conversation, Message } from "../../lib/types";
import { ChatHeader } from "./ChatHeader";
import { ChatInput } from "./ChatInput";
import { MessageList } from "./MessageList";

interface ChatWindowProps {
  conversation: Conversation | null;
  messages: Message[];
  onBack?: () => void;
  onSend?: (text: string) => void;
  onTakeOver?: () => void;
}

export function ChatWindow({
  conversation,
  messages,
  onBack,
  onSend,
  onTakeOver,
}: ChatWindowProps) {
  if (!conversation) {
    return (
      <section className="wa-chat-backdrop flex h-full flex-1 items-center justify-center px-6 text-center">
        <div className="max-w-sm">
          <h2 className="text-xl font-semibold text-wa-text">
            Select a conversation
          </h2>
          <p className="mt-2 text-sm text-wa-text-secondary">
            Pick a customer from the list to view live messages, take over from
            the bot, or jump on a call.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-wa-bg">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 border-b border-wa-divider bg-wa-panel-header px-4 py-2 text-xs text-wa-text-secondary hover:text-wa-text md:hidden"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to conversations
        </button>
      ) : null}
      <ChatHeader conversation={conversation} onTakeOver={onTakeOver} />
      <MessageList messages={messages} />
      <ChatInput onSend={onSend} />
    </section>
  );
}
