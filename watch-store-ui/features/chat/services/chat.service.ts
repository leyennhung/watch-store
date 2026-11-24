import { http } from '@/lib/http/http-client';
import type {
  ChatMessageRequest,
  ChatMessageResponse,
  ConversationResponse,
  ConversationStatus,
  PageResponse,
} from '@/features/chat/types/chat.type';

export interface MediaUploadResponse {
  url: string;
  fileName: string;
  publicId: string;
}

export const chatService = {
  // 1. CUSTOMER APIs
  async getOrCreateCustomerConversation(): Promise<ConversationResponse> {
    return http.get<ConversationResponse>('/chat/customer/conversation');
  },

  async getMessages(
    conversationId: number,
    page = 0,
    size = 30,
  ): Promise<PageResponse<ChatMessageResponse>> {
    return http.get<PageResponse<ChatMessageResponse>>(
      `/chat/conversations/${conversationId}/messages?page=${page}&size=${size}`,
    );
  },

  async sendMessageRest(
    conversationId: number,
    payload: ChatMessageRequest,
  ): Promise<ChatMessageResponse> {
    return http.post<ChatMessageResponse>(
      `/chat/conversations/${conversationId}/messages`,
      payload,
    );
  },

  async uploadChatImage(file: File): Promise<MediaUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return http.post<MediaUploadResponse>('/chat/upload-image', formData);
  },

  // 2. STAFF APIs
  async getWaitingConversations(): Promise<ConversationResponse[]> {
    return http.get<ConversationResponse[]>('/chat/staff/waiting');
  },

  async getStaffAssignedConversations(): Promise<ConversationResponse[]> {
    return http.get<ConversationResponse[]>('/chat/staff/assigned');
  },

  async claimConversation(conversationId: number): Promise<ConversationResponse> {
    return http.post<ConversationResponse>(
      `/chat/conversations/${conversationId}/claim`,
    );
  },

  async closeConversation(conversationId: number): Promise<ConversationResponse> {
    return http.post<ConversationResponse>(
      `/chat/conversations/${conversationId}/close`,
    );
  },

  // 3. ADMIN APIs
  async getAllConversations(
    status?: ConversationStatus,
    staffId?: string,
  ): Promise<ConversationResponse[]> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (staffId) params.append('staffId', staffId);

    const qs = params.toString();
    const endpoint = `/chat/admin/conversations${qs ? `?${qs}` : ''}`;
    return http.get<ConversationResponse[]>(endpoint);
  },

  async assignStaff(
    conversationId: number,
    staffId: string,
    reason?: string,
  ): Promise<ConversationResponse> {
    return http.post<ConversationResponse>(
      `/chat/conversations/${conversationId}/assign`,
      { staffId, reason },
    );
  },

  async reopenConversation(conversationId: number): Promise<ConversationResponse> {
    return http.post<ConversationResponse>(
      `/chat/conversations/${conversationId}/reopen`,
    );
  },
};
