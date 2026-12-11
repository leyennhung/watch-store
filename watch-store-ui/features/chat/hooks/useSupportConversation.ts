'use client';

import { useCallback, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { chatKeys } from '@/features/chat/hooks/chat.keys';
import { chatService } from '@/features/chat/services/chat.service';
import { applySupportConversationResult } from '@/features/chat/realtime/chat-cache-sync';
import { useChatRealtime } from '@/features/chat/realtime/ChatRealtimeProvider';
import { getChatErrorCode, getChatErrorMessage } from '@/features/chat/utils/chat-error';
import { ApiError } from '@/lib/http/http-client';
import type { Conversation } from '@/features/chat/types/chat.type';

type SupportAction =
  | { type: 'claim' }
  | { type: 'assign'; staffId: string; reason?: string }
  | { type: 'transfer'; staffId: string; reason: string }
  | { type: 'release' }
  | { type: 'resolve' }
  | { type: 'close'; reason?: string }
  | { type: 'reopen' };

const SUCCESS_MESSAGE: Record<SupportAction['type'], string> = {
  claim: 'Đã tiếp nhận cuộc hội thoại',
  assign: 'Đã phân công nhân viên',
  transfer: 'Đã chuyển giao cuộc hội thoại',
  release: 'Đã trả cuộc hội thoại về hàng chờ',
  resolve: 'Đã đánh dấu đã giải quyết',
  close: 'Đã đóng cuộc hội thoại',
  reopen: 'Đã mở lại cuộc hội thoại',
};

function runAction(conversationId: number, action: SupportAction): Promise<Conversation> {
  switch (action.type) {
    case 'claim': return chatService.claim(conversationId);
    case 'assign': return chatService.assign(conversationId, action.staffId, action.reason);
    case 'transfer': return chatService.transfer(conversationId, action.staffId, action.reason);
    case 'release': return chatService.release(conversationId);
    case 'resolve': return chatService.resolve(conversationId);
    case 'close': return chatService.close(conversationId, action.reason);
    case 'reopen': return chatService.reopen(conversationId);
  }
}

/**
 * Chi tiết một hội thoại phía nhân viên và các thao tác quản lý.
 * Mọi thao tác đều được backend kiểm tra quyền; nút chỉ hiển thị theo allowedActions do server trả về.
 */
export function useSupportConversation(userId: string, conversationId: number | null) {
  const queryClient = useQueryClient();
  const { isSupervisor } = useChatRealtime();
  const viewer = useMemo(() => ({ userId, isSupervisor }), [userId, isSupervisor]);

  const detailQuery = useQuery({
    queryKey: chatKeys.supportDetail(userId, conversationId ?? 0),
    queryFn: () => chatService.getConversation('support', conversationId as number),
    enabled: conversationId !== null,
    staleTime: 15_000,
    retry: (count, error) => !(error instanceof ApiError && (error.status === 404 || error.status === 403)) && count < 2,
  });

  const notFound = detailQuery.error instanceof ApiError && detailQuery.error.status === 404;

  const mutation = useMutation({
    mutationFn: (action: SupportAction) => runAction(conversationId as number, action),
    onSuccess: (conversation, action) => {
      applySupportConversationResult(queryClient, viewer, conversation);
      void queryClient.invalidateQueries({ queryKey: chatKeys.history(userId, conversation.id) });
      void queryClient.invalidateQueries({ queryKey: chatKeys.supportStats(userId) });
      toast.success(SUCCESS_MESSAGE[action.type]);
    },
    onError: (error) => {
      toast.error(getChatErrorMessage(error));
      const code = getChatErrorCode(error);
      if (code === 'CHAT_ALREADY_ASSIGNED' || code === 'CHAT_INVALID_STATUS' || code === 'CHAT_CONCURRENT_UPDATE'
          || code === 'CHAT_CONVERSATION_NOT_FOUND') {
        void detailQuery.refetch();
        void queryClient.invalidateQueries({ queryKey: chatKeys.supportLists(userId) });
      }
    },
  });

  const updateConversation = useCallback((conversation: Conversation) => {
    applySupportConversationResult(queryClient, viewer, {
      ...conversation,
      allowedActions: conversation.allowedActions ?? detailQuery.data?.allowedActions,
    });
  }, [queryClient, viewer, detailQuery.data?.allowedActions]);

  return {
    conversation: detailQuery.data ?? null,
    isLoading: detailQuery.isLoading,
    isError: detailQuery.isError && !notFound,
    notFound,
    refetch: detailQuery.refetch,
    perform: mutation.mutate,
    isPerforming: mutation.isPending,
    updateConversation,
  };
}

export function useCustomerContext(userId: string, conversationId: number | null) {
  return useQuery({
    queryKey: chatKeys.customerContext(userId, conversationId ?? 0),
    queryFn: () => chatService.getCustomerContext(conversationId as number),
    enabled: conversationId !== null,
    staleTime: 60_000,
    retry: false,
  });
}

export function useConversationHistory(userId: string, conversationId: number | null, enabled: boolean) {
  return useQuery({
    queryKey: chatKeys.history(userId, conversationId ?? 0),
    queryFn: () => chatService.getHistory(conversationId as number),
    enabled: enabled && conversationId !== null,
    staleTime: 30_000,
    retry: false,
  });
}

export function useAssignableStaff(userId: string, enabled: boolean) {
  return useQuery({
    queryKey: chatKeys.assignableStaff(userId),
    queryFn: () => chatService.getAssignableStaff(),
    enabled,
    staleTime: 60_000,
  });
}
