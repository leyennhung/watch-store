import type { ConversationStatus, ConversationTopic } from '@/features/chat/types/chat.type';

export const STATUS_LABEL: Record<ConversationStatus, string> = {
  WAITING: 'Đang chờ tiếp nhận',
  IN_PROGRESS: 'Đang hỗ trợ',
  RESOLVED: 'Đã giải quyết',
  CLOSED: 'Đã đóng',
};

export const TOPIC_LABEL: Record<ConversationTopic, string> = {
  PRODUCT: 'Sản phẩm',
  ORDER: 'Đơn hàng',
  WARRANTY: 'Bảo hành',
  OTHER: 'Vấn đề khác',
};

/** Backend trả LocalDateTime (không múi giờ) theo giờ server; hiển thị theo giờ trình duyệt. */
export function parseChatDate(value?: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatMessageTime(value?: string): string {
  const date = parseChatDate(value);
  return date ? date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
}

export function formatDayLabel(value?: string): string {
  const date = parseChatDate(value);
  if (!date) return '';
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Hôm nay';
  if (date.toDateString() === yesterday.toDateString()) return 'Hôm qua';
  return date.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function dayKey(value?: string): string {
  const date = parseChatDate(value);
  return date ? date.toDateString() : '';
}

/** Thời gian tương đối ngắn cho danh sách hội thoại. */
export function formatRelative(value?: string): string {
  const date = parseChatDate(value);
  if (!date) return '';
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Vừa xong';
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ`;
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds?: number): string {
  if (seconds === undefined || seconds === null) return '';
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Sinh clientMessageId (UUID) cho idempotency; giữ nguyên khi gửi lại. */
export function createClientMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
