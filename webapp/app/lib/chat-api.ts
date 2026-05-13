import { formatMessageFooterTime } from "./chat-datetime";
import { automationApiUrl, dashboardApiUrl } from "./env";
import type {
  Conversation,
  Message,
  MessageAuthor,
  MessageDirection,
} from "./types";

export type ApiChat = {
  chat_id: string;
  phone: string;
  latest_timestamp: string | null;
  last_message_preview: string | null;
};

export type ApiMessageRow = {
  id: string;
  type: string;
  message: string;
  timestamp?: string | null;
};

export type StreamPayload = {
  chat_id: string;
  phone: string;
  message: string;
  type: string;
};

function phoneInitials(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length >= 2) return digits.slice(-2);
  const t = phone.trim();
  return t.length >= 2 ? t.slice(0, 2).toUpperCase() : "?";
}

function formatRelative(iso: string | null): string {
  if (!iso) return "—";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const diff = Date.now() - t;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
}

export function apiChatToConversation(row: ApiChat): Conversation {
  const preview = row.last_message_preview ?? "";
  return {
    id: row.chat_id,
    name: row.phone,
    initials: phoneInitials(row.phone),
    phone: row.phone,
    lastMessage: preview,
    lastMessageAt: formatRelative(row.latest_timestamp),
    status: "idle",
    tag: "bot",
    subtitle: preview || "Conversation",
  };
}

export function mapMessageType(t: string): MessageAuthor {
  const x = t.toLowerCase();
  if (x === "inbound") return "customer";
  if (x === "outbound") return "admin";
  if (x === "customer" || x === "user") return "customer";
  if (x === "bot" || x === "assistant") return "bot";
  if (x === "admin" || x === "human" || x === "agent") return "admin";
  return "customer";
}

/** Maps API / DB `type` strings when they encode channel direction */
export function directionFromApiType(t: string): MessageDirection | undefined {
  const x = t.toLowerCase();
  if (x === "inbound") return "inbound";
  if (x === "outbound") return "outbound";
  return undefined;
}

export function apiRowToMessage(row: ApiMessageRow): Message {
  const sentAt = row.timestamp ?? undefined;
  return {
    id: row.id,
    author: mapMessageType(row.type),
    text: row.message,
    time: formatMessageFooterTime(sentAt),
    sentAt,
    direction: directionFromApiType(row.type),
  };
}

export async function fetchChats(): Promise<ApiChat[]> {
  const res = await fetch(dashboardApiUrl("/chats"));
  if (!res.ok) throw new Error(`Failed to load chats (${res.status})`);
  const data = (await res.json()) as { chats: ApiChat[] };
  return data.chats ?? [];
}

export type TakeoverResponse = { bot_disabled: boolean };

/**
 * Toggle automation bot: `true` = human takeover (bot off), `false` = hand back to bot.
 * Expects FastAPI `POST /dashboard/takeover?bot_disabled=...` on the automation host.
 */
export async function postTakeover(botDisabled: boolean): Promise<TakeoverResponse> {
  const url = new URL(automationApiUrl("/dashboard/takeover"));
  url.searchParams.set("bot_disabled", botDisabled ? "true" : "false");
  const res = await fetch(url.toString(), { method: "POST" });
  if (!res.ok) {
    throw new Error(`Takeover request failed (${res.status})`);
  }
  return (await res.json()) as TakeoverResponse;
}

export type DashboardSendMessageBody = {
  phone: string;
  chat_id: string;
  message: string;
};

/**
 * Manual admin reply on the automation API (WhatsApp send + store + publish).
 * `POST /dashboard/send_message` with JSON body matching the automation handler:
 * `{ "phone", "chat_id", "message" }` → same keys as `body.get("phone")`, etc.
 */
export async function postDashboardSendMessage(
  body: DashboardSendMessageBody,
): Promise<{ status: string }> {
  const phone = body.phone?.trim();
  const chat_id = body.chat_id?.trim();
  const message = body.message?.trim();
  if (!phone || !chat_id || !message) {
    throw new Error("phone, chat_id, and message are required");
  }

  const res = await fetch(automationApiUrl("/dashboard/send_message"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      phone,
      chat_id,
      message,
    }),
  });
  if (!res.ok) {
    let detail = `Failed to send (${res.status})`;
    try {
      const j = (await res.json()) as { detail?: unknown };
      if (typeof j.detail === "string") {
        detail = j.detail;
      }
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  return (await res.json()) as { status: string };
}

export async function fetchMessages(chatId: string): Promise<Message[]> {
  const res = await fetch(
    dashboardApiUrl(`/chats/${encodeURIComponent(chatId)}/messages`),
  );
  if (!res.ok) throw new Error(`Failed to load messages (${res.status})`);
  const data = (await res.json()) as { messages: ApiMessageRow[] };
  return (data.messages ?? []).map(apiRowToMessage);
}

/**
 * When history is refetched, keep any in-flight SSE bubbles until the API row
 * supersedes them (same or longer text), so opening a chat does not wipe live stream updates.
 */
export function mergeFetchedWithLiveTail(
  api: Message[],
  previous: Message[] | undefined,
): Message[] {
  const prior = previous ?? [];
  const sseTail = prior.filter((m) => {
    if (!m.id.startsWith("sse-")) return false;
    return !api.some(
      (a) =>
        a.text === m.text ||
        (m.text.length > 0 &&
          a.text.length >= m.text.length &&
          a.text.startsWith(m.text)),
    );
  });
  return [...api, ...sseTail];
}
