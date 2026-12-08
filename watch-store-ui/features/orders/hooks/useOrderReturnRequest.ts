'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/http/http-client';
import { adminOrderService } from '../services/admin-order.service';
import { orderService } from '../services/order.service';
import type { OrderReturnReceiveRequest, ReviewOrderReturnRequest } from '../types/order-admin.type';
import type { CreateOrderReturnRequest, OrderReturnRequestResponse } from '../types/order.type';
import { adminOrderKeys } from './useAdminOrders';
import { adminOrderSerialKeys } from './useAdminOrderSerials';
import { adminShipmentKeys } from '@/features/shipping/hooks/useAdminShipments';
import { orderKeys } from './useOrders';

// API dùng 404 để báo đơn chưa có hồ sơ trả hàng.
async function readReturnRequest(load: () => Promise<OrderReturnRequestResponse>) {
  try {
    return await load();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

const customerReturnKey = (userId: string, orderId: string) =>
  [...orderKeys.detail(userId, orderId), 'return-request'] as const;

export function useCustomerOrderReturnDetails(userId: string, orderId: string, enabled = true) {
  return useQuery({
    queryKey: customerReturnKey(userId, orderId),
    queryFn: () => readReturnRequest(() => orderService.getReturnRequest(orderId)),
    enabled,
    retry: false,
  });
}

export function useCustomerOrderReturnRequest(userId: string, orderId: string) {
  const queryClient = useQueryClient();
  const queryKey = customerReturnKey(userId, orderId);
  const request = useCustomerOrderReturnDetails(userId, orderId);
  const create = useMutation({
    mutationKey: [...queryKey, 'create'],
    mutationFn: (payload: CreateOrderReturnRequest) =>
      orderService.createReturnRequest(orderId, payload),
    retry: false,
    onSuccess: data => queryClient.setQueryData(queryKey, data),
  });

  return { request, create };
}

export function useAdminOrderReturnRequest(userId: string, orderId: string) {
  const queryClient = useQueryClient();
  const detailKey = adminOrderKeys.detail(userId, orderId);
  const queryKey = [...detailKey, 'return-request'] as const;
  const request = useQuery({
    queryKey,
    queryFn: () => readReturnRequest(() => adminOrderService.getReturnRequest(orderId)),
    retry: false,
  });
  const review = useMutation({
    mutationKey: [...queryKey, 'review'],
    mutationFn: (payload: ReviewOrderReturnRequest) =>
      adminOrderService.reviewReturnRequest(orderId, payload),
    retry: false,
    onSuccess: async data => {
      queryClient.setQueryData(queryKey, data);
      await queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists(userId) });
    },
  });
  const receive = useMutation({
    mutationKey: [...queryKey, 'receive'],
    mutationFn: (payload: OrderReturnReceiveRequest) =>
      adminOrderService.receiveCustomerReturn(orderId, payload),
    retry: false,
    onSettled: async () => {
      await Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: detailKey }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists(userId) }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.stats(userId) }),
        queryClient.invalidateQueries({ queryKey: adminOrderSerialKeys.user(userId) }),
        queryClient.invalidateQueries({ queryKey: adminShipmentKeys.order(userId, orderId) }),
      ]);
    },
  });

  const sync = useMutation({
    mutationKey: [...queryKey, 'sync-shipment'],
    mutationFn: () => adminOrderService.syncReturnShipment(orderId),
    retry: false,
    onSuccess: async data => {
      queryClient.setQueryData(queryKey, data);
      await Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: detailKey }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists(userId) }),
      ]);
    },
  });

  return { request, review, receive, sync };
}
