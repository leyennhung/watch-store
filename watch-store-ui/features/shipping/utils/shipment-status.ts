import type {
  ShipmentStatus, ShipmentRequiredNote,
  OrderShipmentResponse, ShipmentActionResponse,
  ShipmentReconciliationResolution,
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

// Cấu hình hiển thị và kiểm tra điều kiện đối soát.
export const SHIPMENT_RECONCILIATION_MAX_ATTEMPTS = 5;
export const SHIPMENT_RECONCILIATION_MIN_NOT_FOUND = 2;
export const SHIPMENT_POLLING_INTERVAL = 30_000;

// Nhãn lỗi đối soát trả về từ Backend.
const RECONCILIATION_ERROR_LABEL: Record<string, string> = {
  NOT_FOUND: 'GHN không tìm thấy vận đơn theo mã tham chiếu.',
  TIMEOUT: 'Quá thời gian chờ phản hồi từ GHN.',
  NETWORK_ERROR: 'Không thể kết nối đến hệ thống GHN.',
  AUTH_ERROR: 'Không thể xác thực thông tin kết nối GHN.',
  UNAUTHORIZED: 'Thông tin xác thực GHN không hợp lệ.',
  SERVER_ERROR: 'Hệ thống GHN đang gặp sự cố.',
  INVALID_RESPONSE: 'Dữ liệu phản hồi từ GHN không hợp lệ.',
  UNKNOWN: 'Chưa xác định được kết quả xử lý từ GHN.',
};

// Lấy nhãn trạng thái, hỗ trợ trạng thái mới chưa được FE khai báo.
export function getShipmentStatusLabel(status: ShipmentStatus): string {
  return SHIPMENT_STATUS_LABEL[status] ?? status;
}

// Lấy nội dung lỗi đối soát phù hợp để hiển thị trên giao diện.
export function getReconciliationErrorLabel(error?: string | null): string {
  if (!error) return 'Chưa có kết quả đối soát.';

  return RECONCILIATION_ERROR_LABEL[error] ??
    'Chưa thể xác minh kết quả với GHN. Vui lòng kiểm tra lại.';
}

// Lấy nhãn thao tác đang cần đối soát.
export function getShipmentOperationLabel(shipment: ShipmentActionResponse): string {
  if (shipment.pendingOperation === 'CREATE' || shipment.status === 'CREATING') {
    return 'Tạo vận đơn';
  }

  if (shipment.pendingOperation === 'CANCEL' || shipment.status === 'CANCELLING') {
    return 'Hủy vận đơn';
  }

  return 'Đồng bộ vận đơn';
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
    shipment.manualReviewRequired ||
    shipment.status === 'RECONCILIATION_REQUIRED';
}

// Kiểm tra vận đơn còn được phép hủy trước khi bàn giao.
export function isShipmentCancellable(shipment: ShipmentActionResponse): boolean {
  return shipment.provider === 'GHN' &&
    (shipment.status === 'CREATED' || shipment.status === 'PICKING_UP') &&
    Boolean(shipment.trackingCode?.trim()) &&
    !hasShipmentHandover(shipment) &&
    !shipment.deliveredAt && !shipment.returnedAt && !shipment.cancelledAt &&
    !shipment.pendingOperation &&
    !needsShipmentReconciliation(shipment) &&
    !shipment.failureReason;
}

// Chuyển thời gian Backend về timestamp theo múi giờ Việt Nam.
function toTimestamp(value: string): number {
  const normalized = value.trim().replace(' ', 'T');
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);

  return Date.parse(hasTimezone ? normalized : `${normalized}+07:00`);
}

// Kiểm tra thao tác tạo/hủy đã vượt quá thời gian chờ hay chưa.
export function isShipmentOperationExpired(
  shipment: ShipmentActionResponse, now = Date.now(),
): boolean {
  if (!isProcessingShipment(shipment.status)) return false;

  const startedAt = toTimestamp(shipment.operationStartedAt || shipment.updatedAt);

  return Number.isFinite(startedAt) &&
    now - startedAt >= SHIPMENT_OPERATION_TIMEOUT;
}

// Kiểm tra vận đơn có thể đồng bộ hoặc đối soát với GHN.
export function canSyncShipment(shipment: ShipmentActionResponse, now = Date.now()): boolean {
  if (shipment.provider !== 'GHN' || shipment.status === 'CREATE_FAILED') return false;
  if (!shipment.trackingCode?.trim() && !shipment.clientOrderCode?.trim()) return false;

  // Không đồng bộ khi thao tác tạo/hủy vẫn đang được thực hiện.
  if (isProcessingShipment(shipment.status)) {
    return isShipmentOperationExpired(shipment, now);
  }

  return true;
}

// Kiểm tra vận đơn có thể xử lý đối soát thủ công.
export function canResolveShipmentReconciliation(shipment: ShipmentActionResponse): boolean {
  return shipment.provider === 'GHN' &&
    shipment.status === 'RECONCILIATION_REQUIRED' &&
    needsShipmentReconciliation(shipment) &&
    Boolean(shipment.clientOrderCode?.trim());
}

// Kiểm tra có thể xác minh và liên kết vận đơn đã tồn tại hay không.
export function canLinkExistingShipment(shipment: ShipmentActionResponse): boolean {
  return canResolveShipmentReconciliation(shipment) &&
    shipment.pendingOperation === 'CREATE' &&
    !shipment.trackingCode?.trim() &&
    !hasShipmentHandover(shipment) &&
    !shipment.cancelledAt;
}

// Kiểm tra điều kiện xác nhận vận đơn chưa được tạo trên GHN Sandbox.
export function canConfirmShipmentNotCreated(shipment: ShipmentActionResponse): boolean {
  return canLinkExistingShipment(shipment) &&
    (shipment.consecutiveNotFound ?? 0) >= SHIPMENT_RECONCILIATION_MIN_NOT_FOUND;
}

// Kiểm tra phương án xử lý đối soát được lựa chọn.
export function canApplyReconciliationResolution(
  shipment: ShipmentActionResponse,
  resolution: ShipmentReconciliationResolution,
): boolean {
  return resolution === 'LINK_EXISTING'
    ? canLinkExistingShipment(shipment)
    : canConfirmShipmentNotCreated(shipment);
}

// Kiểm tra vận đơn cần tự động tải lại dữ liệu từ Backend.
export function shouldPollShipment(shipment: ShipmentActionResponse): boolean {
  if (['CREATE_FAILED', 'CANCELLED', 'RETURNED'].includes(shipment.status)) {
    return false;
  }

  return isProcessingShipment(shipment.status) ||
    needsShipmentReconciliation(shipment) ||
    [
      'PENDING', 'CREATED', 'PICKING_UP', 'PICKED_UP',
      'IN_TRANSIT', 'DELIVERING', 'DELIVERY_FAILED',
      'DELIVERED', 'RETURNING',
    ].includes(shipment.status);
}

// Tạo thông báo phù hợp với kết quả nghiệp vụ, không chỉ dựa vào HTTP 200.
export function getShipmentResultMessage(
  shipment: ShipmentActionResponse,
  action: 'create' | 'sync' | 'cancel' | 'resolve',
): { type: 'success' | 'warning' | 'error'; message: string } {
  if (needsShipmentReconciliation(shipment)) {
    return {
      type: 'warning',
      message: shipment.manualReviewRequired
        ? 'Chưa xác định được kết quả GHN. Cần Admin kiểm tra thủ công.'
        : 'Vận đơn cần đối soát. Chưa xác định được kết quả xử lý từ GHN.',
    };
  }

  if (isProcessingShipment(shipment.status)) {
    return { type: 'warning', message: 'Đang chờ xác nhận kết quả từ GHN.' };
  }

  if (shipment.status === 'CREATE_FAILED') {
    return action === 'resolve'
      ? {
          type: 'success',
          message: 'Đã giải quyết đối soát. Có thể tạo vận đơn mới nếu đủ điều kiện.',
        }
      : { type: 'error', message: 'Tạo vận đơn thất bại. Vui lòng kiểm tra lại.' };
  }

  if (shipment.failureReason) {
    return { type: 'warning', message: 'Vận đơn còn thông tin cần kiểm tra.' };
  }

  if (action === 'cancel') {
    return shipment.status === 'CANCELLED'
      ? { type: 'success', message: 'Đã hủy vận đơn thành công.' }
      : { type: 'warning', message: 'Vận đơn chưa được xác nhận hủy.' };
  }

  if (action === 'create') {
    return shipment.trackingCode &&
      !['PENDING', 'CANCELLED'].includes(shipment.status)
      ? { type: 'success', message: `Đã tạo vận đơn ${shipment.trackingCode}.` }
      : { type: 'warning', message: 'Chưa xác nhận được kết quả tạo vận đơn.' };
  }

  // Thông báo riêng cho các trạng thái liên quan đến hoàn hàng.
  if (shipment.status === 'DELIVERY_FAILED') {
    return {
      type: 'warning',
      message: 'Giao hàng thất bại. GHN có thể tiếp tục giao lại hoặc hoàn hàng.',
    };
  }

  if (shipment.status === 'RETURNING') {
    return { type: 'warning', message: 'GHN đang hoàn hàng về cửa hàng.' };
  }

  if (shipment.status === 'RETURNED') {
    return {
      type: 'success',
      message: 'GHN đã xác nhận hoàn hàng. Vui lòng kiểm tra trạng thái kiểm nhận của đơn hàng.',
    };
  }

  return {
    type: 'success',
    message: action === 'resolve'
      ? `Đã xử lý đối soát: ${getShipmentStatusLabel(shipment.status)}.`
      : `Đã đồng bộ vận đơn: ${getShipmentStatusLabel(shipment.status)}.`,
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