import { http } from '@/lib/http/http-client';
import type {
  ChatContext,
  ChatHistoryEntry,
  ChatMessage,
  ChatParticipant,
  ChatStats,
  Conversation,
  CreateConversationPayload,
  CreateConversationResult,
  CursorPage,
  CustomerContext,
  MessagePageParams,
  SendMessagePayload,
  SupportListFilters,
} from '@/features/chat/types/chat.type';

const CUSTOMER_BASE = '/chat';
const SUPPORT_BASE = '/mgmt/chat';

function base(context: ChatContext): string {
  return context === 'customer' ? CUSTOMER_BASE : SUPPORT_BASE;
}

function withQuery(path: string, params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

/**
 * API chat dùng HTTP client hiện tại (tự gắn Bearer token và tự refresh khi 401).
 * Gửi tin nhắn chỉ đi qua REST; WebSocket chỉ dùng để nhận event.
 */
export const chatService = {
  // ===== Dùng chung cho hai phía =====

  getConversation(context: ChatContext, conversationId: number): Promise<Conversation> {
    return http.get<Conversation>(`${base(context)}/conversations/${conversationId}`);
  },

  /**
   * Lịch sử tin nhắn (luôn tăng dần theo id).
   * before: tải tin cũ hơn; after: đồng bộ tin mới sau khi kết nối lại.
   */
  listMessages(context: ChatContext, conversationId: number, params: MessagePageParams = {}): Promise<CursorPage<ChatMessage>> {
    return http.get<CursorPage<ChatMessage>>(
      withQuery(`${base(context)}/conversations/${conversationId}/messages`, { ...params }),
    );
  },

  /** Gửi tin nhắn. Idempotent theo clientMessageId: gửi lại trả về bản đã lưu. */
  sendMessage(context: ChatContext, conversationId: number, payload: SendMessagePayload): Promise<ChatMessage> {
    return http.post<ChatMessage>(`${base(context)}/conversations/${conversationId}/messages`, payload);
  },

  markRead(context: ChatContext, conversationId: number, lastReadMessageId: number): Promise<Conversation> {
    return http.post<Conversation>(`${base(context)}/conversations/${conversationId}/read`, { lastReadMessageId });
  },

  // ===== Khách hàng =====

  async getCurrentConversation(): Promise<Conversation | null> {
    const result = await http.get<Conversation | undefined>(`${CUSTOMER_BASE}/conversations/current`);
    return result ?? null;
  },

  createConversation(payload: CreateConversationPayload): Promise<CreateConversationResult> {
    return http.post<CreateConversationResult>(`${CUSTOMER_BASE}/conversations`, payload);
  },

  getCustomerUnreadCount(): Promise<{ count: number }> {
    return http.get<{ count: number }>(`${CUSTOMER_BASE}/unread-count`);
  },

  // ===== Nhân viên / Admin =====

  listSupportConversations(filters: SupportListFilters, cursor?: string | null, size = 20): Promise<CursorPage<Conversation>> {
    return http.get<CursorPage<Conversation>>(
      withQuery(`${SUPPORT_BASE}/conversations`, {
        status: filters.status,
        assignee: filters.assignee,
        unreadOnly: filters.unreadOnly ? true : undefined,
        q: filters.q?.trim() || undefined,
        cursor,
        size,
      }),
    );
  },

  getStats(): Promise<ChatStats> {
    return http.get<ChatStats>(`${SUPPORT_BASE}/stats`);
  },

  claim(conversationId: number): Promise<Conversation> {
    return http.post<Conversation>(`${SUPPORT_BASE}/conversations/${conversationId}/claim`);
  },

  assign(conversationId: number, staffId: string, reason?: string): Promise<Conversation> {
    return http.post<Conversation>(`${SUPPORT_BASE}/conversations/${conversationId}/assign`, { staffId, reason });
  },

  transfer(conversationId: number, staffId: string, reason: string): Promise<Conversation> {
    return http.post<Conversation>(`${SUPPORT_BASE}/conversations/${conversationId}/transfer`, { staffId, reason });
  },

  release(conversationId: number): Promise<Conversation> {
    return http.post<Conversation>(`${SUPPORT_BASE}/conversations/${conversationId}/release`);
  },

  resolve(conversationId: number): Promise<Conversation> {
    return http.post<Conversation>(`${SUPPORT_BASE}/conversations/${conversationId}/resolve`);
  },

  close(conversationId: number, reason?: string): Promise<Conversation> {
    return http.post<Conversation>(`${SUPPORT_BASE}/conversations/${conversationId}/close`, { reason });
  },

  reopen(conversationId: number): Promise<Conversation> {
    return http.post<Conversation>(`${SUPPORT_BASE}/conversations/${conversationId}/reopen`);
  },

  getHistory(conversationId: number): Promise<ChatHistoryEntry[]> {
    return http.get<ChatHistoryEntry[]>(`${SUPPORT_BASE}/conversations/${conversationId}/history`);
  },

  getCustomerContext(conversationId: number): Promise<CustomerContext> {
    return http.get<CustomerContext>(`${SUPPORT_BASE}/conversations/${conversationId}/customer-context`);
  },

  getAssignableStaff(): Promise<ChatParticipant[]> {
    return http.get<ChatParticipant[]>(`${SUPPORT_BASE}/assignable-staff`);
  },
};
