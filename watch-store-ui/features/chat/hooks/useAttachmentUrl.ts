'use client';

import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { chatKeys } from '@/features/chat/hooks/chat.keys';
import { loadAttachmentAccess } from '@/features/chat/services/attachment-url-batcher';
import type { ChatContext } from '@/features/chat/types/chat.type';

/** URL có thời hạn ~10 phút; coi là cũ sau 8 phút để lấy URL mới trước khi hết hạn. */
const URL_STALE_MS = 8 * 60_000;

/**
 * URL xem một ảnh/video. Không lưu URL lâu dài: hết hạn hoặc tải lỗi thì xin URL mới
 * (backend kiểm tra lại quyền mỗi lần cấp).
 */
export function useAttachmentUrl(params: {
  userId: string;
  context: ChatContext;
  conversationId: number;
  attachmentId: number;
  enabled?: boolean;
}) {
  const { userId, context, conversationId, attachmentId, enabled = true } = params;
  const queryClient = useQueryClient();
  const queryKey = [...chatKeys.attachmentUrls(userId, context, conversationId), attachmentId] as const;

  const query = useQuery({
    queryKey,
    queryFn: () => loadAttachmentAccess(context, conversationId, attachmentId),
    enabled,
    staleTime: URL_STALE_MS,
    gcTime: 10 * 60_000,
    retry: 1,
  });

  const refresh = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: [...chatKeys.attachmentUrls(userId, context, conversationId), attachmentId] });
  }, [queryClient, userId, context, conversationId, attachmentId]);

  return {
    url: query.data?.url ?? null,
    denied: query.isSuccess && query.data === null,
    isLoading: query.isLoading,
    isError: query.isError,
    refresh,
  };
}
