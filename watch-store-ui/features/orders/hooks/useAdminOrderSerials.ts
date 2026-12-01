'use client';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import { adminOrderSerialService } from '../services/admin-order-serial.service';
import { adminOrderKeys } from './useAdminOrders';
import type { OrderSerialFilterParams } from '../types/order-serial.type';

// ==================== QUERY KEYS ====================

export const adminOrderSerialKeys = {
  all: ['admin-order-serials'] as const,

  user: (userId: string) =>
    [...adminOrderSerialKeys.all, userId] as const,

  order: (userId: string, orderId: string) =>
    [...adminOrderSerialKeys.user(userId), orderId] as const,

  item: (userId: string, orderId: string, itemId: number) =>
    [...adminOrderSerialKeys.order(userId, orderId), itemId] as const,

  available: (
    userId: string,
    orderId: string,
    itemId: number,
    params: OrderSerialFilterParams,
  ) => [
    ...adminOrderSerialKeys.item(userId, orderId, itemId),
    'available',
    params,
  ] as const,

  assigned: (userId: string, orderId: string, itemId: number) =>
    [...adminOrderSerialKeys.item(userId, orderId, itemId), 'assigned'] as const,
};

// ==================== QUERY ====================

// Lấy danh sách serial khả dụng khi mở dialog.
export function useAvailableSerials(
  userId: string,
  orderId: string,
  itemId: number,
  params: OrderSerialFilterParams = {},
  enabled = true,
) {
  const normalizedParams = {
    q: params.q?.trim() || undefined,
    page: params.page ?? 0,
    size: params.size ?? 10,
  };

  return useQuery({
    queryKey: adminOrderSerialKeys.available(
      userId, orderId, itemId, normalizedParams,
    ),
    queryFn: () => adminOrderSerialService.getAvailableSerials(
      orderId, itemId, normalizedParams,
    ),
    enabled: Boolean(userId && orderId && itemId > 0) && enabled,
    staleTime: 0,
    gcTime: 5 * 60 * 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false,
  });
}

// Lấy serial đã phân bổ khi cần truy vấn riêng.
export function useAssignedSerials(
  userId: string,
  orderId: string,
  itemId: number,
  enabled = true,
) {
  return useQuery({
    queryKey: adminOrderSerialKeys.assigned(userId, orderId, itemId),
    queryFn: () => adminOrderSerialService.getAssignedSerials(orderId, itemId),
    enabled: Boolean(userId && orderId && itemId > 0) && enabled,
    staleTime: 0,
    gcTime: 5 * 60 * 1000,
    retry: false,
  });
}

// ==================== MUTATION ====================

export function useAdminOrderSerialActions(
  userId: string,
  orderId: string,
  itemId: number,
) {
  const queryClient = useQueryClient();

  // Đồng bộ chi tiết đơn và danh sách serial sau khi thao tác.
  async function refreshQueries() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: adminOrderKeys.detail(userId, orderId),
      }),
      queryClient.invalidateQueries({
        queryKey: adminOrderSerialKeys.user(userId),
      }),
    ]);
  }

  // Gán serial.
  const assignSerials = useMutation({
    mutationKey: [
      ...adminOrderSerialKeys.item(userId, orderId, itemId),
      'assign',
    ],
    mutationFn: (serialIds: number[]) =>
      adminOrderSerialService.assignSerials(
        orderId, itemId, { serialIds },
      ),
    onSettled: refreshQueries,
    retry: false,
  });

  // Thu hồi serial.
  const releaseSerial = useMutation({
    mutationKey: [
      ...adminOrderSerialKeys.item(userId, orderId, itemId),
      'release',
    ],
    mutationFn: ({
      serialId,
      reason,
    }: {
      serialId: number;
      reason: string;
    }) =>
      adminOrderSerialService.releaseSerial(
        orderId, itemId, serialId, reason,
      ),
    onSettled: refreshQueries,
    retry: false,
  });

  return {
    assignSerials,
    releaseSerial,
    isSubmitting: assignSerials.isPending || releaseSerial.isPending,
  };
}