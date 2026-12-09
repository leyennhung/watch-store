
'use client';

import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { orderService } from '../services/order.service';
import type { CreateOrderRequest, CreateOrderResponse } from '../types/order.type';

import {
  type OrderAttempt,
  normalizeCartItemIds,
  getCheckoutSignature,
  findPendingAttempt,
  saveOrderAttempt,
  removeOrderAttempt,
  isDefinitiveOrderFailure,
} from '../utils/order-attempt';

const ATTEMPT_EVENT = 'checkout:order-attempt-change';
const STORAGE_ERROR = '__STORAGE_ERROR__';

// Theo dõi thay đổi dữ liệu Order Attempt.
function subscribe(callback: () => void) {
  window.addEventListener(ATTEMPT_EVENT, callback);
  window.addEventListener('storage', callback);

  return () => {
    window.removeEventListener(ATTEMPT_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

// Thông báo khi dữ liệu Order Attempt thay đổi.
function notifyAttemptChanged() {
  window.dispatchEvent(new Event(ATTEMPT_EVENT));
}

// Snapshot mặc định khi render trên Server.
function getServerSnapshot(): string | null {
  return null;
}

export function useCreateOrder(userId: string, cartItemIds: number[]) {
  const queryClient = useQueryClient();
  const submittingRef = useRef(false);

  const [operationError, setOperationError] = useState<string | null>(null);

  const checkoutSignature = getCheckoutSignature(cartItemIds);

  // 1. Đọc attempt liên quan từ sessionStorage.
  const getSnapshot = useCallback((): string => {
    if (!userId) return '';

    try {
      const ids = checkoutSignature
        ? checkoutSignature.split('-').map(Number)
        : [];

      const attempt = findPendingAttempt(userId, ids);

      return attempt ? JSON.stringify(attempt) : '';
    } catch {
      return STORAGE_ERROR;
    }
  }, [userId, checkoutSignature]);

  // 2. Đồng bộ dữ liệu bên ngoài với React.
  const snapshot = useSyncExternalStore(
    subscribe, getSnapshot, getServerSnapshot,
  );

  const isReady = Boolean(userId) && snapshot !== null;

  const storageError = snapshot === STORAGE_ERROR
    ? 'Không thể khôi phục thông tin đặt hàng.'
    : operationError;

  const pendingAttempt: OrderAttempt | null =
    snapshot && snapshot !== STORAGE_ERROR
      ? JSON.parse(snapshot) as OrderAttempt
      : null;

  // 3. Mutation gọi API tạo đơn hàng.
  const mutation = useMutation({
    mutationFn: (attempt: OrderAttempt) =>
      orderService.createOrder(attempt.payload, attempt.idempotencyKey),
    retry: false,
  });

  // 4. Xóa đúng attempt đã xác định kết quả.
  const clearAttempt = (attempt: OrderAttempt) => {
    try {
      removeOrderAttempt(userId, attempt);
      notifyAttemptChanged();
    } catch {
      setOperationError('Không thể cập nhật dữ liệu đặt hàng đã lưu.');
    }
  };

  // 5. Gửi yêu cầu tạo Order.
  const submitAttempt = async (
    attempt: OrderAttempt,
  ): Promise<CreateOrderResponse> => {
    if (submittingRef.current) {
      throw new Error('Đơn hàng đang được xử lý.');
    }

    submittingRef.current = true;

    try {
      const order = await mutation.mutateAsync(attempt);

      // Chỉ xác nhận khi Backend trả về Order hợp lệ.
      if (!order?.orderId || !order.orderCode) {
        throw new Error('Chưa nhận được thông tin đơn hàng hợp lệ.');
      }

      // Đã xác định Order được tạo, không cần giữ attempt.
      clearAttempt(attempt);

      return order;
    } catch (error) {
      // Chỉ xóa khi Backend xác nhận chắc chắn chưa tạo Order.
      if (isDefinitiveOrderFailure(error)) {
        clearAttempt(attempt);
      }

      // Network, timeout hoặc lỗi chưa xác định: giữ attempt.
      throw error;
    } finally {
      submittingRef.current = false;
    }
  };

  // 6. Tạo yêu cầu đặt hàng mới.
  const createOrder = async (
    payload: CreateOrderRequest,
  ): Promise<CreateOrderResponse> => {
    if (!isReady || !userId || storageError) {
      throw new Error('Chưa thể thực hiện đặt hàng.');
    }

    if (submittingRef.current) {
      throw new Error('Đơn hàng đang được xử lý.');
    }

    const ids = normalizeCartItemIds(cartItemIds);

    if (!ids.length) {
      throw new Error('Chưa chọn sản phẩm để đặt hàng.');
    }

    // Kiểm tra trực tiếp storage để tránh sử dụng state cũ.
    const existingAttempt = findPendingAttempt(userId, ids);

    if (existingAttempt) {
      notifyAttemptChanged();
      throw new Error('Vui lòng xác nhận yêu cầu đặt hàng trước.');
    }

    const attempt: OrderAttempt = {
      payload: {
        quoteToken: payload.quoteToken,
        note: payload.note?.trim() || null,
      },
      idempotencyKey: crypto.randomUUID(),
      cartItemIds: ids,
      createdAt: Date.now(),
    };

    // Lưu thành công trước khi gửi request đến Backend.
    try {
      saveOrderAttempt(userId, attempt);
      notifyAttemptChanged();
    } catch {
      setOperationError('Không thể lưu thông tin đặt hàng.');
      throw new Error('Không thể lưu yêu cầu đặt hàng. Vui lòng tải lại trang.');
    }

    return submitAttempt(attempt);
  };

  // 7. Gửi lại request cũ với cùng Idempotency-Key.
  const retryOrder = async (): Promise<CreateOrderResponse> => {
    if (!isReady || !userId || storageError) {
      throw new Error('Chưa thể kiểm tra đơn hàng.');
    }

    const attempt = findPendingAttempt(
      userId, normalizeCartItemIds(cartItemIds),
    );

    if (!attempt) {
      notifyAttemptChanged();
      throw new Error('Không có yêu cầu đặt hàng cần kiểm tra.');
    }

    return submitAttempt(attempt);
  };

  // 8. Cập nhật giỏ hàng sau khi Order được tạo.
  const completeAttempt = () => {
    void queryClient.invalidateQueries({
      queryKey: ['cart', userId],
    });
  };

  return {
    createOrder,
    retryOrder,
    completeAttempt,
    pendingAttempt,
    isReady,
    storageError,
    isCreatingOrder: mutation.isPending,
    error: mutation.error,
  };
}
