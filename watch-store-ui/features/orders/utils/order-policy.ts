import type { OrderDetailResponse } from '../types/order.type';
import type { ShipmentActionResponse } from '@/features/shipping/types/shipment.type';

import {
  hasBlockingShipment,
  hasShipmentHandover,
  isShipmentCancellable,
  isBlockingShipment,
  isShipmentReturned,
} from '@/features/shipping/utils/shipment-status';

// Kiểm tra đơn đã bàn giao hoặc có bằng chứng GHN đã nhận hàng.
export function hasOrderHandover(order: OrderDetailResponse): boolean {
  return Boolean(
    order.shippedAt || order.deliveredAt ||
    order.completedAt || order.cancelledAt,
  ) || order.shipments.some(hasShipmentHandover);
}

// Kiểm tra đơn đã xác nhận và chưa bàn giao vận chuyển.
export function isBeforeHandover(order: OrderDetailResponse): boolean {
  return order.status === 'CONFIRMED' && !hasOrderHandover(order);
}

// Kiểm tra vận đơn đã giao thành công.
export function hasDeliveredShipment(order: OrderDetailResponse): boolean {
  return order.shipments.some(shipment =>
    shipment.provider === 'GHN' &&
    shipment.status === 'DELIVERED' &&
    Boolean(shipment.deliveredAt),
  );
}

// Kiểm tra điều kiện hoàn tất đơn hàng.
export function canCompleteOrder(order: OrderDetailResponse): boolean {
  return order.status === 'DELIVERED' &&
    order.paymentStatus === 'PAID' &&
    Boolean(order.shippedAt) &&
    Boolean(order.deliveredAt) &&
    !order.completedAt &&
    !order.cancelledAt &&
    hasDeliveredShipment(order) &&
    !order.shipments.some(shipment =>
      shipment.status === 'RETURNING' || shipment.status === 'RETURNED',
    );
}

// Kiểm tra điều kiện thanh toán trước khi xử lý đơn hàng.
export function isOrderPaymentValid(order: OrderDetailResponse): boolean {
  return (
    (order.paymentMethod === 'COD' && order.paymentStatus === 'UNPAID') ||
    (order.paymentMethod === 'VNPAY' && order.paymentStatus === 'PAID')
  );
}

// Tính tổng số serial đang được giữ cho đơn hàng.
export function getReservedSerialQuantity(order: OrderDetailResponse): number {
  return new Set(
    order.items.flatMap(item =>
      (item.serials ?? [])
        .filter(serial => serial.status === 'RESERVED')
        .map(serial => serial.serialId),
    ),
  ).size;
}

// Kiểm tra tất cả dòng sản phẩm đã được phân bổ đủ serial hợp lệ.
export function hasEnoughReservedSerials(order: OrderDetailResponse): boolean {
  if (!order.items.length) return false;

  const serialIds = new Set<number>();

  return order.items.every(item => {
    const serials = item.serials ?? [];

    if (!Number.isInteger(item.quantity) || item.quantity <= 0 ||
        serials.length !== item.quantity) return false;

    return serials.every(serial => {
      if (serial.status !== 'RESERVED' || serialIds.has(serial.serialId)) return false;

      serialIds.add(serial.serialId);
      return true;
    });
  });
}

// Kiểm tra điều kiện tạo vận đơn GHN.
export function canCreateShipment(order: OrderDetailResponse): boolean {
  return isBeforeHandover(order) &&
    isOrderPaymentValid(order) &&
    hasEnoughReservedSerials(order) &&
    !hasBlockingShipment(order.shipments);
}

// Trả về nguyên nhân chưa đủ điều kiện tạo vận đơn.
export function getShipmentCreateBlockedReason(order: OrderDetailResponse): string | null {
  if (!isBeforeHandover(order)) return 'Chỉ tạo vận đơn cho đơn đã xác nhận và chưa bàn giao.';
  if (!isOrderPaymentValid(order)) return 'Thanh toán chưa đủ điều kiện tạo vận đơn.';
  if (hasBlockingShipment(order.shipments)) return 'Đơn hàng đang có vận đơn cần xử lý.';
  if (!hasEnoughReservedSerials(order)) return 'Cần phân bổ đầy đủ serial trước khi tạo vận đơn.';

  return null;
}

// Kiểm tra điều kiện hủy vận đơn trước khi bàn giao.
export function canCancelShipment(
  order: OrderDetailResponse,
  shipment: ShipmentActionResponse,
): boolean {
  return order.orderId === shipment.orderId &&
    isBeforeHandover(order) &&
    isShipmentCancellable(shipment);
}

// Kiểm tra điều kiện thay đổi serial của đơn hàng.
export function canManageOrderSerials(order: OrderDetailResponse): boolean {
  return isBeforeHandover(order) &&
    !hasBlockingShipment(order.shipments);
}

// Kiểm tra điều kiện xác nhận đơn hàng.
export function canConfirmOrder(order: OrderDetailResponse): boolean {
  return order.status === 'PENDING_CONFIRMATION' &&
    isOrderPaymentValid(order);
}

// Kiểm tra điều kiện hủy đơn hàng dành cho Admin/Staff.
export function canCancelAdminOrder(order: OrderDetailResponse): boolean {
  return (order.status === 'PENDING_CONFIRMATION' || order.status === 'CONFIRMED') &&
    isOrderPaymentValid(order) &&
    !hasBlockingShipment(order.shipments) &&
    !hasOrderHandover(order);
}

// Tính số tiền thu hộ dự kiến trước khi tạo vận đơn.
export function getExpectedCodAmount(order: OrderDetailResponse): number {
  return order.paymentMethod === 'COD' ? order.totalAmount : 0;
}

// Customer chỉ được hủy đơn trước khi cửa hàng xác nhận.
export function canCancelCustomerOrder(order: OrderDetailResponse): boolean {
  return order.status === 'PENDING_CONFIRMATION' &&
    isOrderPaymentValid(order) &&
    !hasBlockingShipment(order.shipments) &&
    !hasOrderHandover(order) &&
    !order.confirmedAt &&
    !order.cancelledAt;
}

// ==================== RETURN & REFUND ====================

// Kiểm tra vận đơn hợp lệ duy nhất đã được GHN hoàn hàng.
export function hasReturnedShipment(order: OrderDetailResponse): boolean {
  const shipments = order.shipments.filter(shipment =>
    isBlockingShipment(shipment.status),
  );

  return shipments.length === 1 && isShipmentReturned(shipments[0]);
}

// Kiểm tra đầy đủ serial đã xuất kho và chưa được kiểm nhận.
export function hasEnoughSoldSerials(order: OrderDetailResponse): boolean {
  if (!order.items.length) return false;

  const serialIds = new Set<number>();

  const valid = order.items.every(item => {
    const serials = item.serials ?? [];

    if (!Number.isInteger(item.quantity) || item.quantity <= 0 ||
        serials.length !== item.quantity) return false;

    return serials.every(serial => {
      if (
        !Number.isSafeInteger(serial.serialId) ||
        serial.serialId <= 0 ||
        serial.status !== 'SOLD' ||
        serial.returnDisposition != null ||
        serial.warrantyRevokedAt != null ||
        serialIds.has(serial.serialId)
      ) return false;

      serialIds.add(serial.serialId);
      return true;
    });
  });

  return valid && serialIds.size === order.totalQuantity;
}

// Kiểm tra thanh toán đủ điều kiện xử lý hoàn hàng.
export function isReturnPaymentValid(order: OrderDetailResponse): boolean {
  const validStatus =
    (order.paymentMethod === 'COD' &&
      (order.paymentStatus === 'UNPAID' || order.paymentStatus === 'PAID')) ||
    (order.paymentMethod === 'VNPAY' && order.paymentStatus === 'PAID');

  if (!validStatus || order.payments.length !== 1) return false;

  const payment = order.payments[0];

  return payment.paymentMethod === order.paymentMethod &&
    payment.status === order.paymentStatus &&
    payment.amount === order.totalAmount &&
    payment.currency === 'VND' &&
    payment.refundedAmount === 0 &&
    (payment.status === 'PAID' ? Boolean(payment.paidAt) : !payment.paidAt);
}

// Trả về nguyên nhân khiến đơn chưa đủ điều kiện kiểm nhận hàng hoàn.
export function getReturnReceiveBlockedReason(order: OrderDetailResponse): string | null {
  if (order.status === 'RETURNED') return 'Đơn hàng đã được kiểm nhận hoàn tất.';
  if (order.status !== 'RETURNING') return 'Đơn hàng chưa ở trạng thái đang hoàn hàng.';

  if (!order.shippedAt || order.completedAt || order.cancelledAt) {
    return 'Trạng thái xử lý đơn hàng không hợp lệ để kiểm nhận.';
  }

  if (!hasReturnedShipment(order)) {
    return 'GHN chưa xác nhận hoàn hàng hoặc vận đơn chưa đủ điều kiện.';
  }

  if (!hasEnoughSoldSerials(order)) {
    return 'Danh sách serial cần kiểm nhận chưa đầy đủ hoặc không hợp lệ.';
  }

  if (!isReturnPaymentValid(order)) {
    return 'Thông tin thanh toán chưa đủ điều kiện xử lý hoàn hàng.';
  }

  return null;
}

// Kiểm tra điều kiện nghiệp vụ cho phép kiểm nhận hàng hoàn.
export function canReceiveReturn(order: OrderDetailResponse): boolean {
  return getReturnReceiveBlockedReason(order) === null;
}