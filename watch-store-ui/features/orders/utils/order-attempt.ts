import { ApiError } from '@/lib/http/http-client';
import type { CreateOrderRequest } from '../types/order.type';

export interface OrderAttempt {
  payload: CreateOrderRequest;
  idempotencyKey: string;
  cartItemIds: number[];
  createdAt: number;
}

const PREFIX = 'checkout:order-attempt:';

// Chuẩn hóa danh sách sản phẩm đang Checkout.
export function normalizeCartItemIds(ids: number[]): number[] {
  return [...new Set(ids)].sort((a, b) => a - b);
}

// Tạo dấu hiệu nhận biết nhóm CartItem.
export function getCheckoutSignature(ids: number[]): string {
  return normalizeCartItemIds(ids).join('-');
}

// Tạo storage key theo từng yêu cầu đặt hàng.
export function getAttemptKey(userId: string, idempotencyKey: string): string {
  return `${PREFIX}${userId}:${idempotencyKey}`;
}

// Kiểm tra dữ liệu khôi phục.
function isOrderAttempt(value: unknown): value is OrderAttempt {
  if (!value || typeof value !== 'object') return false;

  const attempt = value as Partial<OrderAttempt>;

  return (
    typeof attempt.idempotencyKey === 'string' &&
    Boolean(attempt.idempotencyKey) &&
    typeof attempt.payload?.quoteToken === 'string' &&
    Boolean(attempt.payload.quoteToken) &&
    Array.isArray(attempt.cartItemIds) &&
    attempt.cartItemIds.every(id => Number.isInteger(id) && id > 0) &&
    typeof attempt.createdAt === 'number'
  );
}

// Đọc các lần đặt hàng chưa xác nhận của khách hàng.
export function getOrderAttempts(userId: string): OrderAttempt[] {
  if (typeof window === 'undefined' || !userId) return [];

  const attempts: OrderAttempt[] = [];
  const userPrefix = `${PREFIX}${userId}:`;

  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);

    if (!key?.startsWith(userPrefix)) continue;

    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) continue;

      const attempt: unknown = JSON.parse(raw);

      if (isOrderAttempt(attempt)) attempts.push(attempt);
    } catch {
      // Bỏ qua dữ liệu không hợp lệ.
    }
  }

  // Tương thích với attempt từ phiên bản Checkout cũ.
  const legacy = sessionStorage.getItem(`${PREFIX}${userId}`);

  if (legacy) {
    try {
      const attempt = JSON.parse(legacy);

      if (
        typeof attempt?.payload?.quoteToken === 'string' &&
        typeof attempt?.idempotencyKey === 'string'
      ) {
        attempts.push({
          payload: attempt.payload,
          idempotencyKey: attempt.idempotencyKey,
          cartItemIds: [],
          createdAt: 0,
        });
      }
    } catch {
      // Bỏ qua dữ liệu cũ không hợp lệ.
    }
  }

  return attempts.sort((a, b) => a.createdAt - b.createdAt);
}

// Tìm attempt có sản phẩm trùng với Checkout hiện tại.
export function findPendingAttempt(
  userId: string,
  cartItemIds: number[],
): OrderAttempt | null {
  const selectedIds = new Set(cartItemIds);

  return getOrderAttempts(userId).find(attempt =>
    attempt.cartItemIds.length === 0 ||
    attempt.cartItemIds.some(id => selectedIds.has(id)),
  ) ?? null;
}

// Lưu request trước khi gửi Backend.
export function saveOrderAttempt(userId: string, attempt: OrderAttempt): void {
  sessionStorage.setItem(
    getAttemptKey(userId, attempt.idempotencyKey),
    JSON.stringify(attempt),
  );
}

// Xóa đúng attempt đã được xử lý.
export function removeOrderAttempt(userId: string, attempt: OrderAttempt): void {
  sessionStorage.removeItem(getAttemptKey(userId, attempt.idempotencyKey));

  const legacyKey = `${PREFIX}${userId}`;
  const legacy = sessionStorage.getItem(legacyKey);

  if (legacy) {
    try {
      if (JSON.parse(legacy)?.idempotencyKey === attempt.idempotencyKey) {
        sessionStorage.removeItem(legacyKey);
      }
    } catch {
      // Không xóa dữ liệu không xác định.
    }
  }
}

// Chỉ xóa attempt khi Backend xác nhận chắc chắn chưa tạo Order.
export function isDefinitiveOrderFailure(error: unknown): boolean {
  if (!(error instanceof ApiError) || error.source !== 'HTTP') return false;

  if (!error.data || typeof error.data !== 'object') return false;

  const data = error.data as Record<string, unknown>;

  return data.orderCreated === false;
}