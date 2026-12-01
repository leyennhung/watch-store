'use client';

import { useQuery } from '@tanstack/react-query';
import { orderService } from '../services/order.service';
import { orderKeys } from './useOrders';

// Lấy chi tiết đơn hàng của khách hàng.
export function useOrderDetail(userId: string, orderId: string) {
  return useQuery({
    queryKey: orderKeys.detail(userId, orderId),
    queryFn: () => orderService.getOrderDetail(orderId),
    enabled: Boolean(userId && orderId),
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false,
  });
}