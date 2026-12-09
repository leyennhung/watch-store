'use client';

import { useQuery } from '@tanstack/react-query';
import { orderService } from '../services/order.service';
import type { OrderFilterParams } from '../types/order.type';

// Quản lý query key của module Order.
export const orderKeys = {
  all: ['orders'] as const,

  user: (userId: string) =>['orders', userId] as const,

  lists: (userId: string) =>['orders', userId, 'list'] as const,

  list: (userId: string, params: OrderFilterParams) =>['orders', userId, 'list', params] as const,

  detail: (userId: string, orderId: string) =>['orders', userId, 'detail', orderId] as const,
};

// Lấy danh sách đơn hàng của khách hàng.
export function useOrders(
  userId: string,
  params: OrderFilterParams = {},
) {
  const filters: OrderFilterParams = {
    page: params.page ?? 0,
    size: params.size ?? 10,
    status: params.status,
    paymentStatus: params.paymentStatus,
  };

  return useQuery({
    queryKey: orderKeys.list(userId, filters),
    queryFn: () => orderService.getOrders(filters),
    enabled: Boolean(userId),
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false,
  });
}