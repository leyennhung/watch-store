import type { ChatContext, SupportListFilters } from '@/features/chat/types/chat.type';

/**
 * Query key của chat, theo convention của dự án: gắn userId để cache không lẫn giữa các tài khoản.
 */
export const chatKeys = {
  all: ['chat'] as const,

  user: (userId: string) => [...chatKeys.all, userId] as const,

  customerCurrent: (userId: string) => [...chatKeys.user(userId), 'customer', 'current'] as const,

  customerUnread: (userId: string) => [...chatKeys.user(userId), 'customer', 'unread'] as const,

  messages: (userId: string, context: ChatContext, conversationId: number) =>
    [...chatKeys.user(userId), context, 'messages', conversationId] as const,

  supportLists: (userId: string) => [...chatKeys.user(userId), 'support', 'list'] as const,

  supportList: (userId: string, filters: SupportListFilters) =>
    [...chatKeys.supportLists(userId), filters] as const,

  supportDetail: (userId: string, conversationId: number) =>
    [...chatKeys.user(userId), 'support', 'detail', conversationId] as const,

  supportStats: (userId: string) => [...chatKeys.user(userId), 'support', 'stats'] as const,

  customerContext: (userId: string, conversationId: number) =>
    [...chatKeys.user(userId), 'support', 'customer-context', conversationId] as const,

  history: (userId: string, conversationId: number) =>
    [...chatKeys.user(userId), 'support', 'history', conversationId] as const,

  assignableStaff: (userId: string) => [...chatKeys.user(userId), 'support', 'assignable-staff'] as const,

  attachmentUrls: (userId: string, context: ChatContext, conversationId: number) =>
    [...chatKeys.user(userId), context, 'attachment-urls', conversationId] as const,
};
