export type ConversationTag = "bot" | "flagged" | "human";

export type ConversationStatus = "online" | "away" | "idle" | "offline";

export interface Conversation {
  id: string;
  name: string;
  initials: string;
  phone: string;
  lastMessage: string;
  lastMessageAt: string;
  status: ConversationStatus;
  tag: ConversationTag;
  subtitle: string;
}

export type MessageAuthor = "customer" | "bot" | "admin";

export type MessageDirection = "inbound" | "outbound";

export interface Message {
  id: string;
  author: MessageAuthor;
  text: string;
  time: string;
  /** ISO instant from server or client; used for date pills and footer time fallback */
  sentAt?: string;
  authorLabel?: string;
  /** When set (e.g. from DB), drives bubble side regardless of author role */
  direction?: MessageDirection;
}

export interface ConversationStats {
  todayCount: number;
  bookedCount: number;
  flaggedCount: number;
  avgReplySeconds: number;
  botActive: boolean;
}

export type AppointmentStatus =
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled"
  | "no-show";

export interface Appointment {
  id: string;
  customerPhone: string;
  customerName: string;
  serviceName: string;
  stylistName: string;
  time: string;
  status: string;
}

export type DashboardView = "conversations" | "appointments";
