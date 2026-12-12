'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';

import { chatKeys } from '@/features/chat/hooks/chat.keys';
import { chatService } from '@/features/chat/services/chat.service';
import { useChatRealtime } from '@/features/chat/realtime/ChatRealtimeProvider';
import { flattenMessages, newestMessageId, upsertMessages, type MessagePages } from '@/features/chat/utils/message-merge';
import { createClientMessageId } from '@/features/chat/utils/chat-format';
import { getChatErrorMessage, isRetryableError } from '@/features/chat/utils/chat-error';
import type {
  ChatContext,
  ChatMessage,
  LocalAttachmentRef,
  LocalMessage,
} from '@/features/chat/types/chat.type';

const MAX_SYNC_ROUNDS = 10;

export interface SendInput {
  content?: string;
  attachments?: LocalAttachmentRef[];
}

/**
 * Tạo hội thoại khi gửi tin nhắn đầu tiên (chỉ phía khách hàng).
 * Trả về id hội thoại và tin nhắn đã lưu (nếu được tạo kèm).
 */
export type EnsureConversation = (input: SendInput & { clientMessageId: string }) => Promise<{
  conversationId: number;
  message?: ChatMessage;
}>;

/**
 * Tin nhắn của một hội thoại: lịch sử phân trang (cũ hơn khi cuộn lên), tin nhắn optimistic,
 * gửi lại khi lỗi và đồng bộ sau khi kết nối lại.
 *
 * Chống trùng: mỗi tin optimistic mang clientMessageId; khi bản chính thức đến (từ REST response
 * hoặc WebSocket, thứ tự bất kỳ) thì bản optimistic bị ẩn, và cache gộp theo id.
 */
export function useConversationMessages(params: {
  userId: string;
  context: ChatContext;
  conversationId: number | null;
  ensureConversation?: EnsureConversation;
}) {
  const { userId, context, conversationId, ensureConversation } = params;
  const queryClient = useQueryClient();
  const { connectionEpoch } = useChatRealtime();
  const [locals, setLocals] = useState<LocalMessage[]>([]);

  // Đổi sang hội thoại khác (ví dụ khách bắt đầu hội thoại mới sau khi hội thoại cũ đóng): bỏ các tin tạm
  // của hội thoại cũ. Chuyển từ "chưa có hội thoại" (null) sang hội thoại vừa tạo thì GIỮ tin đang gửi.
  const [trackedConversationId, setTrackedConversationId] = useState(conversationId);
  if (trackedConversationId !== conversationId) {
    setTrackedConversationId(conversationId);
    if (trackedConversationId !== null) setLocals([]);
  }

  const queryKey = useMemo(
    () => (conversationId ? chatKeys.messages(userId, context, conversationId) : ['chat', userId, context, 'messages', 'none']),
    [userId, context, conversationId],
  );

  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => chatService.listMessages(context, conversationId as number, { before: pageParam }),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => (lastPage.hasMore && lastPage.nextCursor ? Number(lastPage.nextCursor) : undefined),
    enabled: conversationId !== null,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  const messages = useMemo(() => flattenMessages(query.data as MessagePages | undefined), [query.data]);

  // Sau mỗi lần kết nối lại: lấy các tin mới hơn tin cuối cùng đang có (bù event bị lỡ khi mất kết nối).
  useEffect(() => {
    if (!conversationId || connectionEpoch === 0) return;
    let cancelled = false;
    const sync = async () => {
      let after = newestMessageId(queryClient.getQueryData<MessagePages>(queryKey));
      if (after === undefined) return;
      for (let round = 0; round < MAX_SYNC_ROUNDS && !cancelled; round += 1) {
        const page = await chatService.listMessages(context, conversationId, { after });
        if (cancelled) return;
        queryClient.setQueryData<MessagePages>(queryKey, (old) => upsertMessages(old, page.items));
        if (!page.hasMore || page.items.length === 0) return;
        after = page.items[page.items.length - 1].id;
      }
    };
    sync().catch(() => {
      // Lỗi đồng bộ không chặn giao diện; lần kết nối/thao tác sau sẽ thử lại.
    });
    return () => {
      cancelled = true;
    };
  }, [connectionEpoch, conversationId, context, queryClient, queryKey]);

  /**
   * Đưa bản chính thức (REST response) vào cache theo id — thay thế, không thêm bản sao.
   * - Cache đã có dữ liệu: upsert theo id (WebSocket có thể đã đưa vào trước; upsert không tạo bản trùng).
   * - Hội thoại vừa được tạo bởi chính lần gửi này: lịch sử chỉ gồm tin này nên khởi tạo cache luôn.
   * - Cache chưa tải (hội thoại có sẵn nhưng chưa mở): KHÔNG tự tạo cache một tin — vì staleTime vô hạn,
   *   lịch sử thật sẽ không bao giờ được tải. Thay vào đó đánh dấu cần tải lại.
   * @return true nếu tin đã có trong cache
   */
  const mergeServerMessage = useCallback((targetConversationId: number, message: ChatMessage, createdNow: boolean): boolean => {
    const key = chatKeys.messages(userId, context, targetConversationId);
    if (queryClient.getQueryData<MessagePages>(key)) {
      queryClient.setQueryData<MessagePages>(key, (old) => upsertMessages(old, [message]));
      return true;
    }
    if (createdNow) {
      queryClient.setQueryData<MessagePages>(key, { pages: [{ items: [message], hasMore: false, nextCursor: null }], pageParams: [undefined] });
      return true;
    }
    void queryClient.invalidateQueries({ queryKey: key });
    return false;
  }, [queryClient, userId, context]);

  const deliver = useCallback(async (local: LocalMessage) => {
    try {
      let targetId = conversationId;
      let saved: ChatMessage | undefined;
      let createdNow = false;
      if (targetId === null) {
        if (!ensureConversation) throw new Error('Chưa có cuộc hội thoại');
        const created = await ensureConversation({
          clientMessageId: local.clientMessageId,
          content: local.content,
          attachments: local.attachments,
        });
        targetId = created.conversationId;
        saved = created.message;
        createdNow = !!created.message;
      }
      if (!saved) {
        saved = await chatService.sendMessage(context, targetId, {
          clientMessageId: local.clientMessageId,
          content: local.content,
          attachmentIds: local.attachments.map((a) => a.id),
        });
      }
      const inCache = mergeServerMessage(targetId, saved, createdNow);
      // Đã có bản chính thức: gỡ bản optimistic (một lần gửi chỉ còn đúng một bubble).
      // Nếu cache đang được tải lại, giữ bản tạm ở trạng thái "đã gửi" (không còn "Đang gửi…");
      // nó tự ẩn khi bản chính thức xuất hiện trong cache (lọc theo clientMessageId bên dưới).
      setLocals((current) => (inCache
        ? current.filter((m) => m.clientMessageId !== local.clientMessageId)
        : current.map((m) => (m.clientMessageId === local.clientMessageId ? { ...m, status: 'sent' as const } : m))));
    } catch (error) {
      setLocals((current) => current.map((m) => (m.clientMessageId === local.clientMessageId
        ? { ...m, status: 'failed', error: getChatErrorMessage(error), retryable: isRetryableError(error) }
        : m)));
    }
  }, [context, conversationId, ensureConversation, mergeServerMessage]);

  /** Gửi tin nhắn mới: hiển thị ngay (optimistic), rồi gọi REST. */
  const send = useCallback((input: SendInput) => {
    const content = input.content?.trim() || undefined;
    const attachments = input.attachments ?? [];
    if (!content && attachments.length === 0) return;
    const local: LocalMessage = {
      clientMessageId: createClientMessageId(),
      content,
      attachments,
      status: 'sending',
      createdAt: new Date().toISOString(),
    };
    setLocals((current) => [...current, local]);
    void deliver(local);
  }, [deliver]);

  /** Gửi lại với CÙNG clientMessageId: server trả bản đã lưu nếu lần trước thực ra đã thành công. */
  const retry = useCallback((clientMessageId: string) => {
    const local = locals.find((m) => m.clientMessageId === clientMessageId);
    if (!local || local.status !== 'failed') return;
    const next: LocalMessage = { ...local, status: 'sending', error: undefined };
    setLocals((current) => current.map((m) => (m.clientMessageId === clientMessageId ? next : m)));
    void deliver(next);
  }, [deliver, locals]);

  const discard = useCallback((clientMessageId: string) => {
    setLocals((current) => current.filter((m) => m.clientMessageId !== clientMessageId));
  }, []);

  // Ẩn tin optimistic khi bản chính thức đã có (WebSocket có thể đến trước REST response).
  const pending = useMemo(() => {
    const confirmed = new Set(messages.map((m) => m.clientMessageId).filter(Boolean));
    return locals.filter((m) => !confirmed.has(m.clientMessageId));
  }, [locals, messages]);

  return {
    messages,
    pending,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    hasOlder: query.hasNextPage,
    isLoadingOlder: query.isFetchingNextPage,
    loadOlder: query.fetchNextPage,
    send,
    retry,
    discard,
  };
}
