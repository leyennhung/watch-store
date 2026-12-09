'use client';

import { useQuery } from '@tanstack/react-query';
import { adminOrderService } from '../services/admin-order.service';
import { adminOrderKeys } from './useAdminOrders';

// Lấy chi tiết đơn hàng dành cho Admin/Staff.
export function useAdminOrderDetail(userId: string, orderId: string, enabled = true) {
  return useQuery({
    queryKey: adminOrderKeys.detail(userId, orderId),
    queryFn: () => adminOrderService.getOrderDetail(orderId),
    enabled: Boolean(userId && orderId) && enabled,

    staleTime: 0,
    gcTime: 5 * 60 * 1000,

    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false,
  });
}