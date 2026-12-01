'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '../services/order.service';
import { orderKeys } from './useOrders';
import type { OrderCancelRequest } from '../types/order.type';

export function useOrderActions(userId: string, orderId: string) {
  const queryClient = useQueryClient();

  // Customer hủy đơn hàng và đồng bộ dữ liệu liên quan.
  const cancelOrder = useMutation({
    mutationKey: [...orderKeys.detail(userId, orderId), 'cancel'],
    mutationFn: (payload: OrderCancelRequest) => orderService.cancelOrder(orderId, payload),
    retry: false,
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: orderKeys.user(userId),
      });
    },
  });

  return {
    cancelOrder,
    isSubmitting: cancelOrder.isPending,
  };
}