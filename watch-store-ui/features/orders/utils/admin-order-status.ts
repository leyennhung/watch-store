import type { OrderStatus } from '../types/order.type';
import type { PaymentMethod, PaymentStatus } from '@/features/payment/types/payment.type';

type StatusConfig = {
  label: string;
  className: string;
};

export const ADMIN_ORDER_STATUS: Record<OrderStatus, StatusConfig> = {
  PENDING_PAYMENT: { label: 'Chờ thanh toán', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  PENDING_CONFIRMATION: { label: 'Chờ xác nhận', className: 'bg-orange-50 text-orange-700 border-orange-200' },
  CONFIRMED: { label: 'Đã xác nhận', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  SHIPPING: { label: 'Đang vận chuyển', className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  DELIVERED: { label: 'Đã giao hàng', className: 'bg-teal-50 text-teal-700 border-teal-200' },
  COMPLETED: { label: 'Hoàn thành', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CANCELLED: { label: 'Đã hủy', className: 'bg-red-50 text-red-700 border-red-200' },
  EXPIRED: { label: 'Hết hạn', className: 'bg-stone-100 text-stone-600 border-stone-200' },
  RETURNING: { label: 'Đang trả hàng', className: 'bg-purple-50 text-purple-700 border-purple-200' },
  RETURNED: { label: 'Đã trả hàng', className: 'bg-violet-50 text-violet-700 border-violet-200' },
};

export const ADMIN_PAYMENT_STATUS: Record<PaymentStatus, StatusConfig> = {
  UNPAID: { label: 'Chưa thanh toán', className: 'bg-stone-100 text-stone-600 border-stone-200' },
  PENDING: { label: 'Chờ thanh toán', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  PAID: { label: 'Đã thanh toán', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  FAILED: { label: 'Thanh toán thất bại', className: 'bg-red-50 text-red-700 border-red-200' },
  CANCELLED: { label: 'Đã hủy thanh toán', className: 'bg-red-50 text-red-700 border-red-200' },
  EXPIRED: { label: 'Hết hạn thanh toán', className: 'bg-stone-100 text-stone-600 border-stone-200' },
  REFUND_PENDING: { label: 'Chờ hoàn tiền', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  PARTIALLY_REFUNDED: { label: 'Hoàn tiền một phần', className: 'bg-purple-50 text-purple-700 border-purple-200' },
  REFUNDED: { label: 'Đã hoàn tiền', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

export const ADMIN_PAYMENT_METHOD: Record<PaymentMethod, string> = {
  COD: 'Thanh toán khi nhận hàng',
  VNPAY: 'Thanh toán qua VNPay',
};

export type AdminOrderTab = 'ALL' | OrderStatus | 'CLOSED';

export const ADMIN_ORDER_TABS: { value: AdminOrderTab; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { value: 'PENDING_CONFIRMATION', label: 'Chờ xác nhận' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'SHIPPING', label: 'Đang giao' },
  { value: 'DELIVERED', label: 'Đã giao' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CLOSED', label: 'Hủy / Trả hàng' },
];

// Chuyển tab giao diện thành trạng thái Backend hỗ trợ.
export function resolveAdminOrderStatus(tab: AdminOrderTab): OrderStatus | OrderStatus[] | undefined {
  if (tab === 'ALL') return undefined;
  if (tab === 'CLOSED') return ['CANCELLED', 'EXPIRED', 'RETURNING', 'RETURNED'];
  return tab;
}