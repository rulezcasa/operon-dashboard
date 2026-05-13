"use client";

import { SendHorizonal } from "lucide-react";
import { useState, type FormEvent } from "react";

interface ChatInputProps {
  onSend?: (text: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend?.(trimmed);
    setValue("");
  }

  return (
    <div className="border-t border-wa-divider bg-wa-panel-header px-3 py-3 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 sm:gap-3"
      >
        <input
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          disabled={disabled}
          placeholder="Reply as admin..."
          className="flex-1 rounded-lg bg-wa-input px-4 py-2 text-sm text-wa-text placeholder:text-wa-text-secondary focus:outline-none focus:ring-1 focus:ring-wa-accent/40 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!value.trim() || disabled}
          className="inline-flex items-center gap-2 rounded-md bg-wa-accent px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-wa-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <SendHorizonal className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
