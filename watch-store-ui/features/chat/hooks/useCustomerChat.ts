'use client';

import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { chatKeys } from '@/features/chat/hooks/chat.keys';
import { chatService } from '@/features/chat/services/chat.service';
import { getChatErrorCode, getChatErrorData } from '@/features/chat/utils/chat-error';
import type { EnsureConversation } from '@/features/chat/hooks/useConversationMessages';
import type { Conversation, ConversationTopic } from '@/features/chat/types/chat.type';

/**
 * Trạng thái chat của khách hàng: hội thoại hiện tại (tiếp tục sau khi tải lại trang),
 * số tin chưa đọc và cách tạo hội thoại khi gửi tin đầu tiên.
 */
export function useCustomerChat(userId: string | null, enabled: boolean) {
  const queryClient = useQueryClient();
  const active = enabled && !!userId;

  const currentQuery = useQuery({
    queryKey: chatKeys.customerCurrent(userId ?? 'anonymous'),
    queryFn: () => chatService.getCurrentConversation(),
    enabled: active,
    staleTime: 60_000,
  });

  const unreadQuery = useQuery({
    queryKey: chatKeys.customerUnread(userId ?? 'anonymous'),
    queryFn: () => chatService.getCustomerUnreadCount(),
    enabled: active,
    staleTime: 60_000,
  });

  const setConversation = useCallback((conversation: Conversation | null) => {
    if (!userId) return;
    queryClient.setQueryData(chatKeys.customerCurrent(userId), conversation);
    if (conversation) {
      queryClient.setQueryData(chatKeys.customerUnread(userId), { count: conversation.unreadCount });
    }
  }, [queryClient, userId]);

  /**
   * Tạo hội thoại với tin nhắn đầu tiên (nếu có văn bản). Khi có tệp đính kèm, hội thoại được tạo
   * trước (không kèm văn bản) để upload tệp, sau đó tin nhắn đầy đủ được gửi như bình thường.
   * Nếu server báo đã có hội thoại mở (ví dụ mở ở tab khác), dùng lại hội thoại đó.
   */
  const createEnsureConversation = useCallback((topic: ConversationTopic, orderId?: string): EnsureConversation =>
    async ({ clientMessageId, content, attachments }) => {
      const sendTextWithCreate = !!content && (!attachments || attachments.length === 0);
      try {
        const result = await chatService.createConversation({
          topic,
          orderId,
          clientMessageId: sendTextWithCreate ? clientMessageId : undefined,
          content: sendTextWithCreate ? content : undefined,
        });
        setConversation(result.conversation);
        return { conversationId: result.conversation.id, message: result.message };
      } catch (error) {
        if (getChatErrorCode(error) === 'CHAT_OPEN_CONVERSATION_EXISTS') {
          const existingId = getChatErrorData<{ conversationId: number }>(error)?.conversationId;
          const existing = await chatService.getCurrentConversation();
          setConversation(existing);
          if (existing && existing.id === existingId) {
            return { conversationId: existing.id };
          }
        }
        throw error;
      }
    }, [setConversation]);

  return {
    conversation: currentQuery.data ?? null,
    isLoading: currentQuery.isLoading,
    isError: currentQuery.isError,
    refetch: currentQuery.refetch,
    unreadCount: unreadQuery.data?.count ?? 0,
    setConversation,
    createEnsureConversation,
  };
}
