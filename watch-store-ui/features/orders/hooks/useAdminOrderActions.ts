'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminOrderService } from '../services/admin-order.service';
import { adminOrderKeys } from './useAdminOrders';
import { OrderCancelRequest } from '../types/order.type';

// Quản lý các thao tác cập nhật đơn hàng.
export function useAdminOrderActions(userId: string, orderId: string) {
  const queryClient = useQueryClient();

  // Đồng bộ các dữ liệu bị ảnh hưởng sau khi cập nhật đơn.
  async function invalidateOrderQueries() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(userId, orderId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.stats(userId) }),
    ]);
  }

  // Xác nhận đơn hàng.
  const confirmOrder = useMutation({
    mutationKey: [...adminOrderKeys.detail(userId, orderId), 'confirm'],
    mutationFn: () => adminOrderService.confirmOrder(orderId),
    retry: false,
    onSettled: invalidateOrderQueries,
  });

  // Hủy đơn hàng.
  const cancelOrder = useMutation({
    mutationKey: [...adminOrderKeys.detail(userId, orderId), 'cancel'],
    mutationFn: (payload: OrderCancelRequest) => adminOrderService.cancelOrder(orderId, payload),
    retry: false,
    onSettled: invalidateOrderQueries,
  });

  const completeOrder = useMutation({
    mutationFn: () =>
      adminOrderService.completeOrder(orderId),

    retry: false,

    onSettled: async () => {
      await Promise.allSettled([
        queryClient.invalidateQueries({
          queryKey: adminOrderKeys.detail(userId, orderId),
        }),
        queryClient.invalidateQueries({
          queryKey: adminOrderKeys.lists(userId),
        }),
        queryClient.invalidateQueries({
          queryKey: adminOrderKeys.stats(userId),
        }),
      ]);
    },
  });
  // Không cho thực hiện nhiều thao tác đồng thời trên cùng giao diện.
  const isSubmitting = confirmOrder.isPending || cancelOrder.isPending || completeOrder.isPending;

  return { confirmOrder, cancelOrder, completeOrder, isSubmitting };
}