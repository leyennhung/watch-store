import type { InfiniteData } from '@tanstack/react-query';
import type { ChatMessage, CursorPage } from '@/features/chat/types/chat.type';

export type MessagePages = InfiniteData<CursorPage<ChatMessage>, number | undefined>;

/**
 * Chèn/cập nhật tin nhắn vào cache theo id (chống trùng).
 *
 * Cùng một tin có thể đến từ REST response và từ WebSocket event, theo thứ tự bất kỳ;
 * hàm này đảm bảo chỉ giữ một bản và các trang vẫn tăng dần theo id.
 * pages[0] là trang mới nhất (tải đầu tiên), các trang sau là tin cũ hơn.
 */
export function upsertMessages(data: MessagePages | undefined, incoming: ChatMessage[]): MessagePages | undefined {
  if (!data || incoming.length === 0) return data;

  const known = new Set<number>();
  data.pages.forEach((page) => page.items.forEach((m) => known.add(m.id)));

  const updates = new Map<number, ChatMessage>();
  const fresh: ChatMessage[] = [];
  incoming.forEach((m) => {
    if (known.has(m.id)) updates.set(m.id, m);
    else if (!fresh.some((f) => f.id === m.id)) fresh.push(m);
  });

  const pages = data.pages.map((page, index) => {
    let items = updates.size > 0 ? page.items.map((m) => updates.get(m.id) ?? m) : page.items;
    if (index === 0 && fresh.length > 0) {
      items = [...items, ...fresh].sort((a, b) => a.id - b.id);
    }
    return items === page.items ? page : { ...page, items };
  });

  return { ...data, pages };
}

/** Danh sách phẳng tăng dần theo id từ các trang (trang cũ nhất trước). */
export function flattenMessages(data: MessagePages | undefined): ChatMessage[] {
  if (!data) return [];
  const all: ChatMessage[] = [];
  for (let i = data.pages.length - 1; i >= 0; i -= 1) all.push(...data.pages[i].items);
  const seen = new Set<number>();
  return all.filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)));
}

export function newestMessageId(data: MessagePages | undefined): number | undefined {
  const first = data?.pages[0]?.items;
  return first && first.length > 0 ? first[first.length - 1].id : undefined;
}
