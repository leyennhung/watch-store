'use client';

import { useQuery } from '@tanstack/react-query';
import { adminShipmentService } from '../services/admin-shipment.service';

// Quản lý query key vận đơn dành riêng cho từng tài khoản Admin/Staff.
export const adminShipmentKeys = {
  all: ['admin-shipments'] as const,

  user: (userId: string) =>
    [...adminShipmentKeys.all, userId] as const,

  order: (userId: string, orderId: string) =>
    [...adminShipmentKeys.user(userId), orderId] as const,

  list: (userId: string, orderId: string) =>
    [...adminShipmentKeys.order(userId, orderId), 'list'] as const,

  detail: (userId: string, orderId: string, shipmentId: string) =>
    [...adminShipmentKeys.order(userId, orderId), 'detail', shipmentId] as const,
};

// Lấy danh sách vận đơn của một đơn hàng.
export function useAdminShipments(userId: string, orderId: string, enabled = true) {
  return useQuery({
    queryKey: adminShipmentKeys.list(userId, orderId),
    queryFn: () => adminShipmentService.getShipments(orderId),

    enabled: Boolean(userId && orderId) && enabled,

    staleTime: 0,
    gcTime: 5 * 60 * 1000,

    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false,
  });
}

// Lấy thông tin chi tiết của một vận đơn.
export function useAdminShipmentDetail(
  userId: string, orderId: string, shipmentId: string, enabled = true,
) {
  return useQuery({
    queryKey: adminShipmentKeys.detail(userId, orderId, shipmentId),
    queryFn: () => adminShipmentService.getShipment(orderId, shipmentId),

    enabled: Boolean(userId && orderId && shipmentId) && enabled,

    staleTime: 0,
    gcTime: 5 * 60 * 1000,

    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: false,
  });
}