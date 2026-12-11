import { chatAttachmentService, type AttachmentAccess } from '@/features/chat/services/chat-attachment.service';
import type { ChatContext } from '@/features/chat/types/chat.type';

interface Waiter {
  resolve: (value: AttachmentAccess | null) => void;
  reject: (error: unknown) => void;
}

interface Batch {
  waiters: Map<number, Waiter[]>;
  timer: ReturnType<typeof setTimeout>;
}

const BATCH_DELAY_MS = 25;
const MAX_IDS_PER_REQUEST = 50;
const batches = new Map<string, Batch>();

/**
 * Gom các yêu cầu URL của nhiều tệp trong cùng hội thoại thành một request
 * (một màn hình nhiều ảnh chỉ gọi API một lần).
 * Trả null nếu người dùng không có quyền xem tệp (backend bỏ qua tệp đó).
 */
export function loadAttachmentAccess(context: ChatContext, conversationId: number, attachmentId: number): Promise<AttachmentAccess | null> {
  const key = `${context}:${conversationId}`;
  return new Promise((resolve, reject) => {
    let batch = batches.get(key);
    if (!batch) {
      batch = {
        waiters: new Map(),
        timer: setTimeout(() => void flush(key, context, conversationId), BATCH_DELAY_MS),
      };
      batches.set(key, batch);
    }
    const list = batch.waiters.get(attachmentId) ?? [];
    list.push({ resolve, reject });
    batch.waiters.set(attachmentId, list);
  });
}

async function flush(key: string, context: ChatContext, conversationId: number): Promise<void> {
  const batch = batches.get(key);
  batches.delete(key);
  if (!batch) return;
  const ids = [...batch.waiters.keys()];
  for (let i = 0; i < ids.length; i += MAX_IDS_PER_REQUEST) {
    const chunk = ids.slice(i, i + MAX_IDS_PER_REQUEST);
    try {
      const results = await chatAttachmentService.getAccessUrls(context, conversationId, chunk);
      const byId = new Map(results.map((r) => [r.attachmentId, r]));
      chunk.forEach((id) => batch.waiters.get(id)?.forEach((w) => w.resolve(byId.get(id) ?? null)));
    } catch (error) {
      chunk.forEach((id) => batch.waiters.get(id)?.forEach((w) => w.reject(error)));
    }
  }
}
