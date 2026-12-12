import type { InfiniteData, QueryClient } from '@tanstack/react-query';

import { chatKeys } from '@/features/chat/hooks/chat.keys';
import { upsertMessages, type MessagePages } from '@/features/chat/utils/message-merge';
import type {
  ChatEventEnvelope,
  Conversation,
  ConversationEventData,
  CursorPage,
  MessageCreatedData,
  MessageReadData,
  SupportListFilters,
  UnreadCountData,
} from '@/features/chat/types/chat.type';

type ConversationPages = InfiniteData<CursorPage<Conversation>, string | null>;

const invalidateTimers = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Gộp nhiều lần invalidate liên tiếp thành một (tránh refetch sau MỖI event).
 * Chỉ dùng cho dữ liệu tổng hợp (danh sách chưa có hội thoại mới, thống kê).
 */
function invalidateDebounced(queryClient: QueryClient, queryKey: readonly unknown[], delay = 800): void {
  const key = JSON.stringify(queryKey);
  const existing = invalidateTimers.get(key);
  if (existing) clearTimeout(existing);
  invalidateTimers.set(key, setTimeout(() => {
    invalidateTimers.delete(key);
    void queryClient.invalidateQueries({ queryKey });
  }, delay));
}

function sortConversations(items: Conversation[]): Conversation[] {
  return [...items].sort((a, b) => {
    const at = a.lastMessageAt ?? '';
    const bt = b.lastMessageAt ?? '';
    if (at !== bt) return at < bt ? 1 : -1;
    return b.id - a.id;
  });
}

/** Bản rút gọn (chỉ id + trạng thái) được gửi cho người không còn quyền xem nội dung. */
function isStub(conversation: Conversation): boolean {
  return conversation.customer === undefined && conversation.lastMessageAt === undefined;
}

// ===================================================================== KHÁCH HÀNG

/**
 * Áp dụng event realtime vào cache của khách hàng (không refetch toàn bộ).
 * Tin nhắn được gộp theo id nên nhận trùng event (nhiều tab, gửi lại) không tạo bản sao.
 */
export function applyCustomerEvent(queryClient: QueryClient, userId: string, event: ChatEventEnvelope): void {
  switch (event.type) {
    case 'MESSAGE_CREATED': {
      const data = event.data as MessageCreatedData;
      queryClient.setQueryData<MessagePages>(
        chatKeys.messages(userId, 'customer', event.conversationId),
        (old) => upsertMessages(old, [data.message]),
      );
      setCustomerConversation(queryClient, userId, data.conversation);
      break;
    }
    case 'UNREAD_COUNT_UPDATED': {
      const data = event.data as UnreadCountData;
      queryClient.setQueryData(chatKeys.customerUnread(userId), { count: data.count });
      break;
    }
    case 'MESSAGE_READ': {
      const data = event.data as MessageReadData;
      setCustomerConversation(queryClient, userId, data.conversation);
      break;
    }
    default: {
      const data = event.data as ConversationEventData;
      setCustomerConversation(queryClient, userId, data.conversation);
    }
  }
}

function setCustomerConversation(queryClient: QueryClient, userId: string, conversation: Conversation): void {
  queryClient.setQueryData<Conversation | null>(chatKeys.customerCurrent(userId), (old) => {
    if (old && old.id !== conversation.id && old.status !== 'CLOSED') return old;
    // Khách đã chọn "Bắt đầu cuộc trò chuyện mới": event muộn của hội thoại đã đóng không được hiện lại nó.
    if (old === null && conversation.status === 'CLOSED') return old;
    // Hội thoại đã đóng không còn thao tác nào cho khách. KHÔNG tải lại "current": API đó chỉ trả hội thoại
    // chưa đóng nên sẽ trả null và khách bị đưa ngay về màn hình lời chào, không thấy thông báo "đã kết thúc".
    // Hội thoại đóng được giữ trong cache cho tới khi khách chọn "Bắt đầu cuộc trò chuyện mới".
    if (conversation.status === 'CLOSED') return { ...conversation, allowedActions: [] };
    return { ...conversation, allowedActions: old?.id === conversation.id ? old.allowedActions : conversation.allowedActions };
  });
}

// ===================================================================== NHÂN VIÊN / ADMIN

interface SupportViewer {
  userId: string;
  isSupervisor: boolean;
}

/** Người xem còn được thấy hội thoại không (cùng quy tắc với backend ChatAccessPolicy). */
function canStillView(conversation: Conversation, viewer: SupportViewer): boolean {
  return viewer.isSupervisor || conversation.status === 'WAITING' || conversation.assignee?.id === viewer.userId;
}

/**
 * Áp dụng event realtime vào cache của trang quản lý chat.
 *
 * - Tin nhắn mới: gộp vào cache tin nhắn (nếu đang mở) và cập nhật mục trong danh sách.
 * - Hội thoại không còn quyền xem (bị chuyển giao): gỡ khỏi danh sách và làm mới chi tiết
 *   (server sẽ trả 404, giao diện báo mất quyền).
 * - Hội thoại chưa có trong danh sách: invalidate có debounce thay vì refetch sau mỗi event.
 */
export function applySupportEvent(queryClient: QueryClient, viewer: SupportViewer, event: ChatEventEnvelope): void {
  const { userId } = viewer;
  const conversationId = event.conversationId;

  if (event.type === 'MESSAGE_CREATED') {
    const data = event.data as MessageCreatedData;
    queryClient.setQueryData<MessagePages>(
      chatKeys.messages(userId, 'support', conversationId),
      (old) => upsertMessages(old, [data.message]),
    );
    upsertConversation(queryClient, viewer, data.conversation);
    return;
  }

  if (event.type === 'MESSAGE_READ') {
    const data = event.data as MessageReadData;
    upsertConversation(queryClient, viewer, data.conversation);
    return;
  }

  if (event.type === 'UNREAD_COUNT_UPDATED') {
    return;
  }

  const data = event.data as ConversationEventData;
  const conversation = data.conversation;
  if (data.accessRevoked || !canStillView(conversation, viewer)) {
    removeConversation(queryClient, userId, conversationId);
    void queryClient.invalidateQueries({ queryKey: chatKeys.supportDetail(userId, conversationId) });
  } else if (isStub(conversation)) {
    applyStub(queryClient, userId, conversation);
  } else {
    upsertConversation(queryClient, viewer, conversation);
    // Danh sách thao tác được phép phụ thuộc người xem: lấy lại chi tiết từ server.
    void queryClient.invalidateQueries({ queryKey: chatKeys.supportDetail(userId, conversationId) });
    void queryClient.invalidateQueries({ queryKey: chatKeys.history(userId, conversationId) });
  }
  invalidateDebounced(queryClient, chatKeys.supportStats(userId));
}

/**
 * Hội thoại có thuộc một danh sách với bộ lọc này không (cùng quy tắc với backend searchForSupport).
 * Trả về null khi không thể tự quyết định ở client (bộ lọc tìm kiếm theo từ khóa): khi đó lấy lại từ server.
 */
function matchesFilters(conversation: Conversation, filters: SupportListFilters, viewer: SupportViewer): boolean | null {
  if (filters.status && conversation.status !== filters.status) return false;
  if (filters.assignee === 'me' && conversation.assignee?.id !== viewer.userId) return false;
  if (filters.assignee === 'unassigned' && conversation.assignee) return false;
  if (filters.assignee && filters.assignee !== 'me' && filters.assignee !== 'unassigned'
    && conversation.assignee?.id !== filters.assignee) return false;
  if (filters.unreadOnly && conversation.unreadCount <= 0) return false;
  if (filters.q) return null;
  return true;
}

/** Bộ lọc được lưu ở phần tử cuối của query key danh sách (xem chatKeys.supportList). */
function filtersOf(queryKey: readonly unknown[]): SupportListFilters {
  const last = queryKey[queryKey.length - 1];
  return last && typeof last === 'object' ? (last as SupportListFilters) : {};
}

function withoutConversation(data: ConversationPages, conversationId: number): { data: ConversationPages; found: boolean } {
  let found = false;
  const pages = data.pages.map((page) => {
    if (!page.items.some((c) => c.id === conversationId)) return page;
    found = true;
    return { ...page, items: page.items.filter((c) => c.id !== conversationId) };
  });
  return { data: found ? { ...data, pages } : data, found };
}

/**
 * Cập nhật MỘT hội thoại trong từng danh sách đang được cache, theo bộ lọc riêng của danh sách đó:
 * - Còn khớp bộ lọc: thay bản cũ và sắp xếp lại (hoặc lấy lại danh sách nếu chưa có trong đó).
 * - Không còn khớp (ví dụ vừa được tiếp nhận nên rời tab "Chờ tiếp nhận"): gỡ khỏi danh sách.
 * Trước đây hội thoại được ghi vào mọi danh sách bất kể bộ lọc, khiến tab "Chờ tiếp nhận"
 * hiển thị cả hội thoại đã chuyển sang "Đang hỗ trợ".
 */
function upsertConversation(queryClient: QueryClient, viewer: SupportViewer, conversation: Conversation): void {
  const { userId } = viewer;
  if (!canStillView(conversation, viewer)) {
    removeConversation(queryClient, userId, conversation.id);
    return;
  }

  queryClient.setQueryData<Conversation>(chatKeys.supportDetail(userId, conversation.id), (old) =>
    old ? { ...conversation, allowedActions: old.allowedActions } : old);

  queryClient.getQueriesData<ConversationPages>({ queryKey: chatKeys.supportLists(userId) }).forEach(([queryKey, data]) => {
    if (!data) return;
    const match = matchesFilters(conversation, filtersOf(queryKey), viewer);
    const { data: rest, found } = withoutConversation(data, conversation.id);

    if (match === false) {
      if (found) queryClient.setQueryData<ConversationPages>(queryKey, rest);
      return;
    }
    if (match === null || !found) {
      // Không tự xác định được, hoặc hội thoại mới thuộc danh sách này: lấy lại đúng danh sách này.
      if (found) queryClient.setQueryData<ConversationPages>(queryKey, rest);
      invalidateDebounced(queryClient, queryKey);
      return;
    }
    const pages = [...rest.pages];
    pages[0] = { ...pages[0], items: sortConversations([conversation, ...pages[0].items]) };
    queryClient.setQueryData<ConversationPages>(queryKey, { ...rest, pages });
  });
  invalidateDebounced(queryClient, chatKeys.supportStats(userId));
}

/** Bản rút gọn chỉ có id và trạng thái: gỡ khỏi các danh sách lọc theo trạng thái khác. */
function applyStub(queryClient: QueryClient, userId: string, stub: Conversation): void {
  queryClient.getQueriesData<ConversationPages>({ queryKey: chatKeys.supportLists(userId) }).forEach(([queryKey, data]) => {
    if (!data) return;
    const filters = filtersOf(queryKey);
    if (!filters.status || filters.status === stub.status) return;
    const { data: rest, found } = withoutConversation(data, stub.id);
    if (found) queryClient.setQueryData<ConversationPages>(queryKey, rest);
  });
}

function removeConversation(queryClient: QueryClient, userId: string, conversationId: number): void {
  queryClient.setQueriesData<ConversationPages>({ queryKey: chatKeys.supportLists(userId) }, (old) =>
    (old ? withoutConversation(old, conversationId).data : old));
}

/** Cập nhật cache sau khi một thao tác REST thành công (claim, chuyển giao, đã đọc...). */
export function applySupportConversationResult(queryClient: QueryClient, viewer: SupportViewer, conversation: Conversation): void {
  queryClient.setQueryData(chatKeys.supportDetail(viewer.userId, conversation.id), conversation);
  upsertConversation(queryClient, viewer, conversation);
}
