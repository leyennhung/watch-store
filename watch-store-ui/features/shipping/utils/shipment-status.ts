import type {
  ShipmentStatus, ShipmentRequiredNote,
  OrderShipmentResponse, ShipmentActionResponse,
} from '../types/shipment.type';

// Nhãn hiển thị trạng thái vận đơn.
export const SHIPMENT_STATUS_LABEL: Record<ShipmentStatus, string> = {
  PENDING: 'Chờ xử lý',
  CREATING: 'Đang tạo vận đơn',
  CREATE_FAILED: 'Tạo vận đơn thất bại',
  RECONCILIATION_REQUIRED: 'Cần đối soát',
  CREATED: 'Đã tạo vận đơn',
  PICKING_UP: 'Đang lấy hàng',
  PICKED_UP: 'Đã lấy hàng',
  IN_TRANSIT: 'Đang vận chuyển',
  DELIVERING: 'Đang giao hàng',
  DELIVERED: 'Giao hàng thành công',
  DELIVERY_FAILED: 'Giao hàng thất bại',
  RETURNING: 'Đang hoàn hàng',
  RETURNED: 'Đã hoàn hàng',
  CANCELLING: 'Đang hủy vận đơn',
  CANCELLED: 'Đã hủy vận đơn',
};

// Màu sắc hiển thị tương ứng với từng trạng thái.
export const SHIPMENT_STATUS_CLASS: Record<ShipmentStatus, string> = {
  PENDING: 'border-stone-200 bg-stone-100 text-stone-600',
  CREATING: 'border-blue-200 bg-blue-50 text-blue-700',
  CREATE_FAILED: 'border-red-200 bg-red-50 text-red-700',
  RECONCILIATION_REQUIRED: 'border-amber-200 bg-amber-50 text-amber-700',
  CREATED: 'border-blue-200 bg-blue-50 text-blue-700',
  PICKING_UP: 'border-sky-200 bg-sky-50 text-sky-700',
  PICKED_UP: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  IN_TRANSIT: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  DELIVERING: 'border-blue-200 bg-blue-50 text-blue-700',
  DELIVERED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  DELIVERY_FAILED: 'border-red-200 bg-red-50 text-red-700',
  RETURNING: 'border-orange-200 bg-orange-50 text-orange-700',
  RETURNED: 'border-purple-200 bg-purple-50 text-purple-700',
  CANCELLING: 'border-amber-200 bg-amber-50 text-amber-700',
  CANCELLED: 'border-stone-200 bg-stone-100 text-stone-500',
};

// Danh sách chính sách kiểm tra hàng của GHN.
export const SHIPMENT_REQUIRED_NOTES: {
  value: ShipmentRequiredNote;
  label: string;
}[] = [
  { value: 'CHOXEMHANGKHONGTHU', label: 'Cho xem hàng, không thử hàng' },
  { value: 'CHOTHUHANG', label: 'Cho thử hàng' },
  { value: 'KHONGCHOXEMHANG', label: 'Không cho xem hàng' },
];

// Thời gian chờ trước khi cho phép đối soát thao tác bị gián đoạn.
export const SHIPMENT_OPERATION_TIMEOUT = 2 * 60 * 1000;

// Lấy nhãn trạng thái, hỗ trợ trạng thái mới chưa được FE khai báo.
export function getShipmentStatusLabel(status: ShipmentStatus): string {
  return SHIPMENT_STATUS_LABEL[status] ?? status;
}

// Kiểm tra vận đơn có đang chặn nghiệp vụ Order hay không.
export function isBlockingShipment(status: ShipmentStatus): boolean {
  return status !== 'CANCELLED' && status !== 'CREATE_FAILED';
}

// Kiểm tra đơn hàng còn vận đơn đang hoạt động hoặc cần xử lý.
export function hasBlockingShipment(shipments: readonly OrderShipmentResponse[]): boolean {
  return shipments.some(shipment => isBlockingShipment(shipment.status));
}

// Kiểm tra vận đơn đang thực hiện thao tác với GHN.
export function isProcessingShipment(status: ShipmentStatus): boolean {
  return status === 'CREATING' || status === 'CANCELLING';
}

// Kiểm tra vận đơn có kết quả chưa xác định hoặc cần đối soát.
export function needsShipmentReconciliation(shipment: ShipmentActionResponse): boolean {
  return shipment.reconciliationRequired ||
    shipment.status === 'RECONCILIATION_REQUIRED';
}

// Kiểm tra vận đơn còn được phép hủy trước khi bàn giao.
export function isShipmentCancellable(shipment: ShipmentActionResponse): boolean {
  return shipment.provider === 'GHN' &&
    (shipment.status === 'CREATED' || shipment.status === 'PICKING_UP') &&
    Boolean(shipment.trackingCode) &&
    !hasShipmentHandover(shipment) &&
    !shipment.deliveredAt && !shipment.returnedAt && !shipment.cancelledAt &&
    !needsShipmentReconciliation(shipment) &&
    !shipment.failureReason;
}

// Chuyển thời gian Backend về timestamp theo múi giờ Việt Nam.
function toTimestamp(value: string): number {
  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);
  return Date.parse(hasTimezone ? value : `${value}+07:00`);
}

// Kiểm tra thao tác tạo/hủy đã vượt quá thời gian chờ hay chưa.
export function isShipmentOperationExpired(shipment: ShipmentActionResponse, now = Date.now()): boolean {
  if (!isProcessingShipment(shipment.status)) return false;

  const updatedAt = toTimestamp(shipment.updatedAt);
  return Number.isFinite(updatedAt) && now - updatedAt >= SHIPMENT_OPERATION_TIMEOUT;
}

// Kiểm tra vận đơn có thể đồng bộ hoặc đối soát với GHN.
export function canSyncShipment(shipment: ShipmentActionResponse, now = Date.now()): boolean {
  if (shipment.provider !== 'GHN' || shipment.status === 'CREATE_FAILED') return false;
  if (!shipment.trackingCode && !shipment.clientOrderCode) return false;

  // Không đồng bộ khi thao tác tạo/hủy vẫn đang được thực hiện.
  if (isProcessingShipment(shipment.status)) {
    return isShipmentOperationExpired(shipment, now);
  }

  return true;
}

// Tạo thông báo phù hợp với kết quả nghiệp vụ, không chỉ dựa vào HTTP 200.
export function getShipmentResultMessage(
  shipment: ShipmentActionResponse,
  action: 'create' | 'sync' | 'cancel',
): { type: 'success' | 'warning' | 'error'; message: string } {
  if (needsShipmentReconciliation(shipment) || isProcessingShipment(shipment.status)) {
    // Thông báo riêng cho các trạng thái liên quan đến hoàn hàng.
      if (action === 'sync') {
        if (shipment.status === 'DELIVERY_FAILED') {
          return {
            type: 'warning',
            message: 'Giao hàng thất bại. GHN có thể tiếp tục giao lại hoặc hoàn hàng.',
          };
        }

        if (shipment.status === 'RETURNING') {
          return {
            type: 'warning',
            message: 'GHN đang hoàn hàng về cửa hàng.',
          };
        }

        if (shipment.status === 'RETURNED') {
          return {
            type: 'success',
            message: 'GHN đã xác nhận hoàn hàng. Vui lòng kiểm tra trạng thái kiểm nhận của đơn hàng.',
          };
        }
      }

      return {
        type: 'success',
        message: `Đã đồng bộ vận đơn: ${getShipmentStatusLabel(shipment.status)}.`,
      };
  }

  if (shipment.status === 'CREATE_FAILED') {
    return { type: 'error', message: shipment.failureReason || 'Tạo vận đơn thất bại.' };
  }

  if (shipment.failureReason) {
    return { type: 'warning', message: shipment.failureReason };
  }

  if (action === 'cancel') {
    return shipment.status === 'CANCELLED'
      ? { type: 'success', message: 'Đã hủy vận đơn thành công.' }
      : { type: 'warning', message: 'Vận đơn chưa được xác nhận hủy.' };
  }

  if (action === 'create') {
    return shipment.trackingCode && !['PENDING', 'CANCELLED'].includes(shipment.status)
      ? { type: 'success', message: `Đã tạo vận đơn ${shipment.trackingCode}.` }
      : { type: 'warning', message: 'Chưa xác nhận được kết quả tạo vận đơn.' };
  }

  return {
    type: 'success',
    message: `Đã đồng bộ vận đơn: ${getShipmentStatusLabel(shipment.status)}.`,
  };
}

// Kiểm tra trạng thái cho thấy GHN đã nhận hàng.
export function isShipmentAfterPickup(status: ShipmentStatus): boolean {
  return [
    'PICKED_UP', 'IN_TRANSIT', 'DELIVERING', 'DELIVERED',
    'DELIVERY_FAILED', 'RETURNING', 'RETURNED',
  ].includes(status);
}

// Kiểm tra vận đơn đã có bằng chứng bàn giao.
export function hasShipmentHandover(shipment: OrderShipmentResponse): boolean {
  return Boolean(shipment.pickedUpAt) ||
    isShipmentAfterPickup(shipment.status);
}

// Kiểm tra vận đơn GHN đã hoàn hàng và có đầy đủ bằng chứng.
export function isShipmentReturned(shipment: OrderShipmentResponse): boolean {
  return shipment.provider === 'GHN' &&
    shipment.status === 'RETURNED' &&
    Boolean(shipment.trackingCode?.trim()) &&
    Boolean(shipment.pickedUpAt) &&
    Boolean(shipment.returnedAt) &&
    !shipment.cancelledAt;
}