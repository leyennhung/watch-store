'use client';

import { useQuery } from '@tanstack/react-query';
import { adminOrderService } from '../services/admin-order.service';
import { adminOrderKeys } from './useAdminOrders';

// Lấy thống kê tổng quan đơn hàng dành cho Admin/Staff.
export function useAdminOrderStats(userId: string, enabled = true) {
  return useQuery({
    queryKey: adminOrderKeys.stats(userId),
    queryFn: () => adminOrderService.getOrderStats(),
    enabled: Boolean(userId) && enabled,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false,
  });
}