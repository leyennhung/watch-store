import { http } from '@/lib/http/http-client';
import type {
  ShipmentCreateRequest, ShipmentActionResponse,
  ShipmentReconciliationRequest,
} from '../types/shipment.type';

// Xây dựng đường dẫn API quản lý vận đơn của đơn hàng.
function shipmentPath(orderId: string, shipmentId?: string): string {
  const base = `/mgmt/orders/${encodeURIComponent(orderId)}/shipments`;
  return shipmentId ? `${base}/${encodeURIComponent(shipmentId)}` : base;
}

export const adminShipmentService = {
  // Lấy danh sách vận đơn và lịch sử vận đơn của đơn hàng.
  getShipments: (orderId: string): Promise<ShipmentActionResponse[]> =>
    http.get<ShipmentActionResponse[]>(shipmentPath(orderId)),

  // Lấy thông tin chi tiết của một vận đơn.
  getShipment: (orderId: string, shipmentId: string): Promise<ShipmentActionResponse> =>
    http.get<ShipmentActionResponse>(shipmentPath(orderId, shipmentId)),

  // Tạo vận đơn mới trên hệ thống GHN.
  createShipment: (orderId: string, payload: ShipmentCreateRequest): Promise<ShipmentActionResponse> =>
    http.post<ShipmentActionResponse>(shipmentPath(orderId), payload),

  // Đồng bộ trạng thái vận đơn từ hệ thống GHN.
  syncShipment: (orderId: string, shipmentId: string): Promise<ShipmentActionResponse> =>
    http.post<ShipmentActionResponse>(`${shipmentPath(orderId, shipmentId)}/sync`, {}),

  // Hủy vận đơn trước khi bàn giao cho đơn vị vận chuyển.
  cancelShipment: (orderId: string, shipmentId: string): Promise<ShipmentActionResponse> =>
    http.post<ShipmentActionResponse>(`${shipmentPath(orderId, shipmentId)}/cancel`, {}),

  // Xử lý đối soát thủ công sau khi xác minh kết quả trên GHN Sandbox.
  resolveReconciliation: (
    orderId: string, shipmentId: string, payload: ShipmentReconciliationRequest,
  ): Promise<ShipmentActionResponse> =>
    http.post<ShipmentActionResponse>(
      `${shipmentPath(orderId, shipmentId)}/reconciliation/resolve`, payload,
    ),
};