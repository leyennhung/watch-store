'use client';

import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { adminOrderService } from '../services/admin-order.service';
import type { AdminOrderFilterParams } from '../types/order-admin.type';

// Quản lý query key dành riêng cho Admin/Staff.
export const adminOrderKeys = {
  all: ['admin-orders'] as const,

  user: (userId: string) =>
    [...adminOrderKeys.all, userId] as const,

  lists: (userId: string) =>
    [...adminOrderKeys.user(userId), 'list'] as const,

  list: (userId: string, params: AdminOrderFilterParams) =>
    [...adminOrderKeys.lists(userId), params] as const,

  details: (userId: string) =>
    [...adminOrderKeys.user(userId), 'detail'] as const,

  detail: (userId: string, orderId: string) =>
    [...adminOrderKeys.details(userId), orderId] as const,

  stats: (userId: string) =>
    [...adminOrderKeys.user(userId), 'stats'] as const,
};

// Chuẩn hóa bộ lọc trước khi tạo query key và gọi API.
function normalizeFilters(params: AdminOrderFilterParams): AdminOrderFilterParams {
  const statuses = params.status
    ? [...new Set(Array.isArray(params.status) ? params.status : [params.status])].sort()
    : [];

  return {
    page: params.page ?? 0,
    size: params.size ?? 10,
    q: params.q?.trim() || undefined,
    status: statuses.length > 0 ? statuses : undefined,
    paymentMethod: params.paymentMethod,
    paymentStatus: params.paymentStatus,
    returnRequestStatus: params.returnRequestStatus,
    userId: params.userId?.trim() || undefined,
    fromDate: params.fromDate || undefined,
    toDate: params.toDate || undefined,
    sort: params.sort ?? 'newest',
  };
}

// Lấy danh sách đơn hàng dành cho Admin/Staff.
export function useAdminOrders(
  userId: string,
  params: AdminOrderFilterParams = {},
  enabled = true,
) {
  const filters = normalizeFilters(params);

  return useQuery({
    queryKey: adminOrderKeys.list(userId, filters),
    queryFn: () => adminOrderService.getOrders(filters),
    enabled: Boolean(userId) && enabled,

    staleTime: 0,
    gcTime: 5 * 60 * 1000,

    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false,

    // Giữ dữ liệu cũ khi chuyển bộ lọc trong cùng tài khoản.
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === userId
        ? keepPreviousData(previousData)
        : undefined,
  });
}
