'use client';

import { useEffect, useRef } from 'react';

import { chatService } from '@/features/chat/services/chat.service';
import type { ChatContext, ChatMessage, Conversation } from '@/features/chat/types/chat.type';

const DEBOUNCE_MS = 600;

/**
 * Đánh dấu đã đọc khi người dùng thực sự đang xem: cửa sổ chat mở, tab đang hiển thị
 * và danh sách đang ở cuối. Có debounce; con trỏ đã đọc chỉ tiến lên (backend cũng đảm bảo).
 */
export function useMarkConversationRead(params: {
  context: ChatContext;
  conversation: Conversation | null | undefined;
  messages: ChatMessage[];
  active: boolean;
  atBottom: boolean;
  onUpdated: (conversation: Conversation) => void;
}) {
  const { context, conversation, messages, active, atBottom, onUpdated } = params;
  const lastSentRef = useRef<{ conversationId: number; messageId: number } | null>(null);

  const conversationId = conversation?.id;
  const myLastRead = conversation?.myLastReadMessageId ?? 0;
  const unread = conversation?.unreadCount ?? 0;
  const latestId = messages.length > 0 ? messages[messages.length - 1].id : undefined;

  useEffect(() => {
    if (!active || !atBottom || !conversationId || latestId === undefined) return;
    if (latestId <= myLastRead && unread === 0) return;
    const last = lastSentRef.current;
    if (last && last.conversationId === conversationId && last.messageId >= latestId) return;

    const timer = setTimeout(() => {
      if (document.visibilityState !== 'visible') return;
      lastSentRef.current = { conversationId, messageId: latestId };
      chatService.markRead(context, conversationId, latestId)
        .then(onUpdated)
        .catch(() => {
          lastSentRef.current = null;
        });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [active, atBottom, conversationId, latestId, myLastRead, unread, context, onUpdated]);
}
