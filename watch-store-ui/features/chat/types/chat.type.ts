export type ConversationStatus = 'WAITING' | 'ACTIVE' | 'CLOSED';
export type MessageType = 'TEXT' | 'IMAGE';

export interface ConversationResponse {
  id: number;
  customerId: string;
  customerName: string;
  customerEmail: string;
  assignedStaffId: string | null;
  assignedStaffName: string | null;
  status: ConversationStatus;
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
  lastMessageSenderId: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageResponse {
  id: number;
  conversationId: number;
  senderId: string;
  senderName: string;
  senderRole: 'CUSTOMER' | 'STAFF' | 'ADMIN';
  messageType: MessageType;
  content: string | null;
  attachmentUrl: string | null;
  clientMessageId?: string;
  createdAt: string;
}

export interface ChatMessageRequest {
  conversationId: number;
  clientMessageId?: string;
  content?: string;
  messageType: MessageType;
  attachmentUrl?: string;
}

export interface PresenceEvent {
  userId: string;
  status: 'ONLINE' | 'OFFLINE';
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
