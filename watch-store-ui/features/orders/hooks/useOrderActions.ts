'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '../services/order.service';
import { orderKeys } from './useOrders';
import type { OrderCancelRequest } from '../types/order.type';

export function useOrderActions(userId: string, orderId: string) {
  const queryClient = useQueryClient();

  // Đồng bộ danh sách và chi tiết đơn hàng sau khi thao tác.
  async function refreshOrderData() {
    await Promise.allSettled([
      queryClient.invalidateQueries({
        queryKey: orderKeys.detail(userId, orderId),
      }),
      queryClient.invalidateQueries({
        queryKey: orderKeys.lists(userId),
      }),
    ]);
  }

  // Customer hủy đơn hàng.
  const cancelOrder = useMutation({
    mutationKey: [...orderKeys.detail(userId, orderId), 'cancel'],
    mutationFn: (payload: OrderCancelRequest) =>
      orderService.cancelOrder(orderId, payload),
    retry: false,
    onSettled: refreshOrderData,
  });

  // Customer xác nhận đã nhận hàng và hoàn thành đơn hàng.
  const completeOrder = useMutation({
    mutationKey: [...orderKeys.detail(userId, orderId), 'complete'],
    mutationFn: () => orderService.completeOrder(orderId),
    retry: false,
    onSettled: refreshOrderData,
  });

  // Xóa kết quả và lỗi của các thao tác trước đó.
  function resetActions() {
    cancelOrder.reset();
    completeOrder.reset();
  }

  return {
    cancelOrder,
    completeOrder,
    resetActions,
    isSubmitting: cancelOrder.isPending || completeOrder.isPending,
  };
}