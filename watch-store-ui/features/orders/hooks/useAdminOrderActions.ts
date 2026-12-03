'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminOrderService } from '../services/admin-order.service';
import { adminOrderKeys } from './useAdminOrders';
import { adminOrderSerialKeys } from './useAdminOrderSerials';
import { adminShipmentKeys } from '@/features/shipping/hooks/useAdminShipments';
import type { OrderCancelRequest } from '../types/order.type';
import type { OrderReturnReceiveRequest } from '../types/order-admin.type';

// Quản lý các thao tác cập nhật đơn hàng.
export function useAdminOrderActions(userId: string, orderId: string) {
  const queryClient = useQueryClient();
  const detailKey = adminOrderKeys.detail(userId, orderId);

  // Đồng bộ dữ liệu đơn hàng, vận đơn và serial sau khi cập nhật.
  async function invalidateOrderQueries() {
    await Promise.allSettled([
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: detailKey }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.stats(userId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderSerialKeys.user(userId) }),
      queryClient.invalidateQueries({ queryKey: adminShipmentKeys.order(userId, orderId) }),
    ]);
  }

  // Xác nhận đơn hàng.
  const confirmOrder = useMutation({
    mutationKey: [...detailKey, 'confirm'],
    mutationFn: () => adminOrderService.confirmOrder(orderId),
    retry: false,
    onSettled: invalidateOrderQueries,
  });

  // Hủy đơn hàng.
  const cancelOrder = useMutation({
    mutationKey: [...detailKey, 'cancel'],
    mutationFn: (payload: OrderCancelRequest) =>
      adminOrderService.cancelOrder(orderId, payload),
    retry: false,
    onSettled: invalidateOrderQueries,
  });

  // Hoàn tất đơn hàng đã giao thành công.
  const completeOrder = useMutation({
    mutationKey: [...detailKey, 'complete'],
    mutationFn: () => adminOrderService.completeOrder(orderId),
    retry: false,
    onSettled: invalidateOrderQueries,
  });

  // Kiểm nhận toàn bộ hàng hoàn từ GHN.
  const receiveReturn = useMutation({
    mutationKey: [...detailKey, 'receive-return'],
    mutationFn: (payload: OrderReturnReceiveRequest) =>
      adminOrderService.receiveReturn(orderId, payload),
    retry: false,
    onSettled: invalidateOrderQueries,
  });

  // Kiểm tra có thao tác cập nhật đơn hàng đang thực hiện hay không.
  const isSubmitting =
    confirmOrder.isPending ||
    cancelOrder.isPending ||
    completeOrder.isPending ||
    receiveReturn.isPending;

  // Xóa kết quả và lỗi trước khi thực hiện thao tác mới.
  function resetActions() {
    confirmOrder.reset();
    cancelOrder.reset();
    completeOrder.reset();
    receiveReturn.reset();
  }

  return {
    confirmOrder,
    cancelOrder,
    completeOrder,
    receiveReturn,
    isSubmitting,
    resetActions,
  };
}