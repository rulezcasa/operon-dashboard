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
  avatarColor: string;
}

export type MessageAuthor = "customer" | "bot" | "admin";

export interface Message {
  id: string;
  author: MessageAuthor;
  text: string;
  time: string;
  authorLabel?: string;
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
