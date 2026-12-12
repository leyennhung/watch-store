// Kiểu dữ liệu chat, khớp với DTO của backend (module com.watchstore.chat).

export type ConversationStatus = 'WAITING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type ConversationTopic = 'PRODUCT' | 'ORDER' | 'WARRANTY' | 'OTHER';
export type MessageSenderType = 'CUSTOMER' | 'STAFF' | 'ADMIN' | 'SYSTEM';
export type ChatMessageType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'SYSTEM';
export type AttachmentResourceType = 'IMAGE' | 'VIDEO';
export type AttachmentStatus = 'PENDING' | 'ATTACHED' | 'EXPIRED';

export type ChatAction =
  | 'REPLY'
  | 'CLAIM'
  | 'ASSIGN'
  | 'TRANSFER'
  | 'RELEASE'
  | 'RESOLVE'
  | 'CLOSE'
  | 'REOPEN';

/** Phía khách hàng gọi /api/v1/chat, phía hỗ trợ gọi /api/v1/mgmt/chat. */
export type ChatContext = 'customer' | 'support';

export interface ChatParticipant {
  id?: string;
  displayName: string;
  email?: string;
  avatarUrl?: string;
}

export interface ChatAttachment {
  id: number;
  resourceType: AttachmentResourceType;
  format: string;
  mimeType: string;
  originalFilename?: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSeconds?: number;
  status: AttachmentStatus;
}

export interface ChatMessage {
  id: number;
  conversationId: number;
  /** Chỉ có khi người xem là người gửi; dùng để ghép với tin nhắn optimistic. */
  clientMessageId?: string;
  senderType: MessageSenderType;
  sender?: ChatParticipant;
  mine: boolean;
  messageType: ChatMessageType;
  content?: string;
  systemEvent?: string;
  attachments?: ChatAttachment[];
  createdAt: string;
}

export interface RelatedOrder {
  id: string;
  orderCode: string;
}

export interface RelatedProduct {
  id: number;
  name: string;
  slug: string;
}

export interface Conversation {
  id: number;
  status: ConversationStatus;
  topic?: ConversationTopic;
  customer?: ChatParticipant;
  assignee?: ChatParticipant;
  lastMessagePreview?: string;
  lastMessageAt?: string;
  lastMessageId?: number;
  unreadCount: number;
  myLastReadMessageId?: number;
  otherSideLastReadMessageId?: number;
  relatedOrder?: RelatedOrder;
  relatedProduct?: RelatedProduct;
  allowedActions?: ChatAction[];
  createdAt?: string;
  assignedAt?: string;
  resolvedAt?: string;
  closedAt?: string;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor?: string | null;
  hasMore: boolean;
}

export interface CreateConversationPayload {
  topic: ConversationTopic;
  orderId?: string;
  productId?: number;
  clientMessageId?: string;
  content?: string;
}

export interface CreateConversationResult {
  conversation: Conversation;
  message?: ChatMessage;
}

export interface SendMessagePayload {
  clientMessageId: string;
  content?: string;
  attachmentIds?: number[];
}

export interface MessagePageParams {
  before?: number;
  after?: number;
  limit?: number;
}

export interface SupportListFilters {
  status?: ConversationStatus;
  assignee?: 'me' | 'unassigned' | string;
  unreadOnly?: boolean;
  q?: string;
}

export interface ChatStats {
  waiting: number;
  inProgress: number;
  resolved: number;
  closed: number;
  mineInProgress: number;
  supportUnread: number;
}

export interface CustomerContext {
  id: string;
  fullName?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  memberSince?: string;
  ordersVisible: boolean;
  orderCount?: number;
  recentOrders?: Array<{
    id: string;
    orderCode: string;
    status?: string;
    totalAmount?: number;
    createdAt?: string;
  }>;
}

export interface ChatHistoryEntry {
  /** Định danh ổn định do server cấp (ví dụ "A-12", "S-5"). */
  id: string;
  kind: 'ASSIGNMENT' | 'STATUS';
  action?: string;
  fromStatus?: ConversationStatus;
  toStatus?: ConversationStatus;
  actor?: ChatParticipant;
  previousStaff?: ChatParticipant;
  newStaff?: ChatParticipant;
  reason?: string;
  at?: string;
}

// ===== Realtime events =====

export type ChatEventType =
  | 'MESSAGE_CREATED'
  | 'MESSAGE_READ'
  | 'CONVERSATION_CREATED'
  | 'CONVERSATION_ASSIGNED'
  | 'CONVERSATION_TRANSFERRED'
  | 'CONVERSATION_STATUS_CHANGED'
  | 'UNREAD_COUNT_UPDATED';

export interface ChatEventEnvelope<T = unknown> {
  type: ChatEventType;
  conversationId: number;
  occurredAt: string;
  data: T;
}

export interface MessageCreatedData {
  message: ChatMessage;
  conversation: Conversation;
}

export interface ConversationEventData {
  conversation: Conversation;
  /** true: người nhận vừa mất quyền xem hội thoại (bị chuyển giao/trả về hàng chờ). */
  accessRevoked?: boolean;
}

export interface MessageReadData {
  side: 'CUSTOMER' | 'SUPPORT';
  lastReadMessageId: number;
  conversation: Conversation;
}

export interface UnreadCountData {
  count: number;
}

export type ChatConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'offline'
  | 'unauthorized';

// ===== Tin nhắn optimistic (chưa được server xác nhận) =====

/** sent: server đã lưu, đang chờ bản chính thức xuất hiện trong cache (không còn hiển thị "Đang gửi…"). */
export type LocalMessageStatus = 'sending' | 'sent' | 'failed';

export interface LocalMessage {
  clientMessageId: string;
  content?: string;
  attachments: LocalAttachmentRef[];
  status: LocalMessageStatus;
  createdAt: string;
  error?: string;
  /** false: lỗi nghiệp vụ (4xx) — gửi lại cũng không thành công, chỉ cho phép xóa. */
  retryable?: boolean;
}

/** Tệp đính kèm đã upload xong (PENDING) được gửi kèm tin nhắn. */
export interface LocalAttachmentRef {
  id: number;
  resourceType: AttachmentResourceType;
  previewUrl?: string;
  originalFilename?: string;
  sizeBytes: number;
}
