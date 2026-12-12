'use client';

import { useCallback, useMemo } from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';

import { chatKeys } from '@/features/chat/hooks/chat.keys';
import { chatService } from '@/features/chat/services/chat.service';
import {
  SUPPORT_MONITOR_TOPIC,
  SUPPORT_QUEUE_TOPIC,
  useChatRealtime,
  useChatSubscription,
} from '@/features/chat/realtime/ChatRealtimeProvider';
import { applySupportEvent } from '@/features/chat/realtime/chat-cache-sync';
import type { ChatEventEnvelope, SupportListFilters } from '@/features/chat/types/chat.type';

/**
 * Dữ liệu trang quản lý chat: danh sách hội thoại (cursor), thống kê và đăng ký topic realtime.
 * Topic hàng chờ dành cho mọi người có quyền hỗ trợ; topic giám sát chỉ dành cho supervisor
 * (backend cũng kiểm tra lại khi SUBSCRIBE).
 */
export function useSupportInbox(userId: string, filters: SupportListFilters) {
  const queryClient = useQueryClient();
  const { canSupport, isSupervisor, connectionEpoch } = useChatRealtime();

  const listQuery = useInfiniteQuery({
    queryKey: chatKeys.supportList(userId, filters),
    queryFn: ({ pageParam }) => chatService.listSupportConversations(filters, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => (last.hasMore ? last.nextCursor ?? undefined : undefined),
    // Không dùng keepPreviousData: khi đổi tab, danh sách của tab cũ không được hiển thị dưới tab mới.
    staleTime: 30_000,
  });

  const statsQuery = useQuery({
    queryKey: chatKeys.supportStats(userId),
    queryFn: () => chatService.getStats(),
    staleTime: 30_000,
  });

  const viewer = useMemo(() => ({ userId, isSupervisor }), [userId, isSupervisor]);
  const onTopicEvent = useCallback((event: ChatEventEnvelope) => {
    applySupportEvent(queryClient, viewer, event);
  }, [queryClient, viewer]);

  useChatSubscription(canSupport ? SUPPORT_QUEUE_TOPIC : null, onTopicEvent);
  useChatSubscription(isSupervisor ? SUPPORT_MONITOR_TOPIC : null, onTopicEvent);

  const conversations = useMemo(() => {
    const seen = new Set<number>();
    return (listQuery.data?.pages ?? []).flatMap((page) => page.items)
      .filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
  }, [listQuery.data]);

  return {
    conversations,
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    refetch: listQuery.refetch,
    hasMore: listQuery.hasNextPage,
    loadMore: listQuery.fetchNextPage,
    isLoadingMore: listQuery.isFetchingNextPage,
    stats: statsQuery.data,
    connectionEpoch,
  };
}
