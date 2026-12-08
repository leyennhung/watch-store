import type { OrderReturnRequestResponse, OrderReturnRequestStatus } from '../types/order.type';

export const orderReturnRequestLabels: Record<OrderReturnRequestStatus, string> = {
  REQUESTED: 'Chờ duyệt',
  APPROVED: 'Đã duyệt trả hàng',
  REJECTED: 'Đã từ chối',
  RECEIVED: 'Đã kiểm nhận',
};

export const customerReturnStatusLabels: Record<OrderReturnRequestStatus, string> = {
  REQUESTED: 'Chờ duyệt hoàn hàng',
  APPROVED: 'Chờ bạn bàn giao hàng',
  REJECTED: 'Yêu cầu hoàn hàng bị từ chối',
  RECEIVED: 'Đã kiểm nhận hàng hoàn',
};

export const returnRequestStatusClasses: Record<OrderReturnRequestStatus, string> = {
  REQUESTED: 'bg-amber-50 text-amber-800 ring-amber-200',
  APPROVED: 'bg-sky-50 text-sky-800 ring-sky-200',
  REJECTED: 'bg-rose-50 text-rose-800 ring-rose-200',
  RECEIVED: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
};

export function getReturnProgress(request: OrderReturnRequestResponse): string {
  if (request.status !== 'APPROVED') {
    return request.status === 'REQUESTED' ? 'Yêu cầu hoàn hàng' : customerReturnStatusLabels[request.status];
  }
  switch (request.returnShippingStatus) {
    case 'CREATING': return 'Đang tạo vận đơn hoàn';
    case 'CREATED':
    case 'PICKING_UP': return 'Chờ GHN lấy hàng';
    case 'PICKED_UP':
    case 'IN_TRANSIT':
    case 'DELIVERING': return 'Đang vận chuyển hàng hoàn';
    case 'DELIVERED': return 'Chờ kho kiểm nhận';
    case 'CANCELLED':
    case 'DELIVERY_FAILED':
    case 'RETURNING':
    case 'RETURNED':
    case 'RECONCILIATION_REQUIRED': return 'Vận đơn hoàn cần đối soát';
    default: return 'Đã duyệt · Chờ tạo vận đơn';
  }
}
