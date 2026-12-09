import type { PaymentMethod, PaymentStatus } from '@/features/payment/types/payment.type';
import type { OrderStatus } from '../types/order.type';
import type { ReturnDisposition } from '../types/order-serial.type';

type StatusConfig = {
  label: string;
  className: string;
};

// Cấu hình hiển thị trạng thái đơn hàng.
export const ORDER_STATUS_CONFIG: Record<OrderStatus, StatusConfig> = {
  PENDING_PAYMENT: {
    label: 'Chờ thanh toán',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  PENDING_CONFIRMATION: {
    label: 'Chờ xác nhận',
    className: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  SHIPPING: {
    label: 'Đang giao hàng',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  DELIVERED: {
    label: 'Đã giao hàng',
    className: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  COMPLETED: {
    label: 'Hoàn thành',
    className: 'bg-green-50 text-green-700 border-green-200',
  },
  CANCELLED: {
    label: 'Đã hủy',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
  EXPIRED: {
    label: 'Đã hết hạn',
    className: 'bg-gray-100 text-gray-600 border-gray-200',
  },
  RETURNING: {
    label: 'Đang hoàn hàng',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  RETURNED: {
    label: 'Đã hoàn hàng',
    className: 'bg-gray-100 text-gray-700 border-gray-200',
  },
};

// Cấu hình hiển thị trạng thái thanh toán.
export const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, StatusConfig> = {
  UNPAID: {
    label: 'Chưa thanh toán',
    className: 'bg-gray-100 text-gray-600 border-gray-200',
  },
  PENDING: {
    label: 'Chờ thanh toán',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  PAID: {
    label: 'Đã thanh toán',
    className: 'bg-green-50 text-green-700 border-green-200',
  },
  FAILED: {
    label: 'Thanh toán thất bại',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
  CANCELLED: {
    label: 'Đã hủy thanh toán',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
  EXPIRED: {
    label: 'Thanh toán hết hạn',
    className: 'bg-gray-100 text-gray-600 border-gray-200',
  },
  REFUND_PENDING: {
    label: 'Chờ hoàn tiền',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  PARTIALLY_REFUNDED: {
    label: 'Đã hoàn tiền một phần',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  REFUNDED: {
    label: 'Đã hoàn tiền',
    className: 'bg-green-50 text-green-700 border-green-200',
  },
};

// Nhãn phương thức thanh toán.
export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  COD: 'Thanh toán khi nhận hàng',
  VNPAY: 'Thanh toán qua VNPay',
};

// Cấu hình hiển thị kết quả kiểm nhận hàng hoàn.
export const RETURN_DISPOSITION_CONFIG: Record<ReturnDisposition, StatusConfig> = {
  RESTOCK: {
    label: 'Đã nhập lại kho',
    className: 'bg-green-50 text-green-700 border-green-200',
  },
  DAMAGED: {
    label: 'Sản phẩm hư hỏng',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
  REPAIR: {
    label: 'Cần sửa chữa',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
};

// Danh sách lựa chọn khi kiểm nhận từng serial.
export const RETURN_DISPOSITION_OPTIONS: {
  value: ReturnDisposition;
  label: string;
  description: string;
}[] = [
  {
    value: 'RESTOCK',
    label: 'Đủ điều kiện nhập kho',
    description: 'Sản phẩm đủ điều kiện bán lại, được cộng vào tồn kho.',
  },
  {
    value: 'DAMAGED',
    label: 'Sản phẩm hư hỏng',
    description: 'Sản phẩm không đủ điều kiện bán lại, không cộng tồn kho.',
  },
  {
    value: 'REPAIR',
    label: 'Cần sửa chữa',
    description: 'Sản phẩm cần sửa chữa trước khi có thể bán lại.',
  },
];

// Bộ lọc trạng thái trên trang danh sách đơn hàng.
export const ORDER_STATUS_TABS: {
  label: string;
  value: OrderStatus | 'ALL';
}[] = [
  { label: 'Tất cả', value: 'ALL' },
  { label: 'Chờ thanh toán', value: 'PENDING_PAYMENT' },
  { label: 'Chờ xác nhận', value: 'PENDING_CONFIRMATION' },
  { label: 'Đã xác nhận', value: 'CONFIRMED' },
  { label: 'Đang giao', value: 'SHIPPING' },
  { label: 'Đã giao', value: 'DELIVERED' },
  { label: 'Hoàn thành', value: 'COMPLETED' },
  { label: 'Đã hủy', value: 'CANCELLED' },
  { label: 'Đang hoàn', value: 'RETURNING' },
  { label: 'Đã hoàn', value: 'RETURNED' },
];