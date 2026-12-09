'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminShipmentService } from '../services/admin-shipment.service';
import { adminShipmentKeys } from './useAdminShipments';
import type {
  ShipmentCreateRequest, ShipmentActionResponse,
  ShipmentReconciliationRequest,
} from '../types/shipment.type';

type ResolveReconciliationVariables = {
  shipmentId: string;
  payload: ShipmentReconciliationRequest;
};

// Quản lý các thao tác tạo, đồng bộ, hủy và đối soát vận đơn.
export function useAdminShipmentActions(
  userId: string,
  orderId: string,
  onChanged?: () => void | Promise<void>,
) {
  const queryClient = useQueryClient();
  const orderKey = adminShipmentKeys.order(userId, orderId);

  // Đồng bộ cache vận đơn và thông báo module tích hợp cập nhật dữ liệu.
  async function refreshRelatedData() {
    await Promise.allSettled([
      queryClient.invalidateQueries({ queryKey: orderKey }),
      Promise.resolve().then(() => onChanged?.()),
    ]);
  }

  // Cập nhật ngay cache chi tiết và danh sách từ kết quả Backend.
  async function updateShipmentCache(shipment: ShipmentActionResponse) {
    await queryClient.cancelQueries({ queryKey: orderKey });

    queryClient.setQueryData(
      adminShipmentKeys.detail(userId, orderId, shipment.shipmentId),
      shipment,
    );

    queryClient.setQueryData<ShipmentActionResponse[]>(
      adminShipmentKeys.list(userId, orderId),
      previous => {
        if (!previous) return previous;

        const exists = previous.some(item => item.shipmentId === shipment.shipmentId);

        return exists
          ? previous.map(item => item.shipmentId === shipment.shipmentId ? shipment : item)
          : [shipment, ...previous];
      },
    );
  }

  // Tạo vận đơn mới, không tự động retry để tránh tạo trùng trên GHN.
  const createShipment = useMutation<ShipmentActionResponse, Error, ShipmentCreateRequest>({
    mutationKey: [...orderKey, 'create'],
    mutationFn: payload => adminShipmentService.createShipment(orderId, payload),
    retry: false,
    onSuccess: updateShipmentCache,
    onSettled: refreshRelatedData,
  });

  // Đồng bộ trạng thái vận đơn từ GHN.
  const syncShipment = useMutation<ShipmentActionResponse, Error, string>({
    mutationKey: [...orderKey, 'sync'],
    mutationFn: shipmentId => adminShipmentService.syncShipment(orderId, shipmentId),
    retry: false,
    onSuccess: updateShipmentCache,
    onSettled: refreshRelatedData,
  });

  // Hủy vận đơn, không tự động retry khi chưa xác định kết quả GHN.
  const cancelShipment = useMutation<ShipmentActionResponse, Error, string>({
    mutationKey: [...orderKey, 'cancel'],
    mutationFn: shipmentId => adminShipmentService.cancelShipment(orderId, shipmentId),
    retry: false,
    onSuccess: updateShipmentCache,
    onSettled: refreshRelatedData,
  });

  // Xử lý đối soát thủ công, không tự động gửi lại request.
  const resolveReconciliation = useMutation<
    ShipmentActionResponse, Error, ResolveReconciliationVariables
  >({
    mutationKey: [...orderKey, 'resolve-reconciliation'],
    mutationFn: ({ shipmentId, payload }) =>
      adminShipmentService.resolveReconciliation(orderId, shipmentId, payload),
    retry: false,
    onSuccess: updateShipmentCache,
    onSettled: refreshRelatedData,
  });

  // Kiểm tra có thao tác vận đơn nào đang được thực hiện hay không.
  const isSubmitting =
    createShipment.isPending ||
    syncShipment.isPending ||
    cancelShipment.isPending ||
    resolveReconciliation.isPending;

  // Xóa kết quả và lỗi của các mutation trước khi thực hiện thao tác mới.
  function resetActions() {
    createShipment.reset();
    syncShipment.reset();
    cancelShipment.reset();
    resolveReconciliation.reset();
  }

  return {
    createShipment,
    syncShipment,
    cancelShipment,
    resolveReconciliation,
    isSubmitting,
    resetActions,
  };
}