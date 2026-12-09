import type {PaymentMethod, PaymentStatus} from '@/features/payment/types/payment.type';

import type {
  OrderStatus,
  OrderDetailResponse,
  PageResponse,
} from './order.type';
import type { ReturnDisposition } from './order-serial.type';
export type { OrderActionResponse } from './order.type';
export type AdminOrderSort =
  | 'newest'
  | 'oldest'
  | 'total-asc'
  | 'total-desc';

// Bộ lọc danh sách đơn hàng dành cho Admin/Staff.
export interface AdminOrderFilterParams {
  page?: number;
  size?: number;
  q?: string;
  status?: OrderStatus | OrderStatus[];
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  returnRequestStatus?: import('./order.type').OrderReturnRequestStatus;
  userId?: string;
  fromDate?: string;
  toDate?: string;
  sort?: AdminOrderSort;
}

// Thông tin tài khoản khách hàng đặt đơn.
export interface OrderCustomerResponse {
  userId: string;
  fullName: string;
  email: string;
}

// Thông tin đơn hàng hiển thị trong danh sách quản lý.
export interface AdminOrderListResponse {
  orderId: string;
  orderCode: string;

  customer: OrderCustomerResponse;
  recipientName: string;
  recipientPhone: string;

  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;

  totalQuantity: number;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;

  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Response danh sách đơn hàng có phân trang.
export type AdminOrderPageResponse = PageResponse<AdminOrderListResponse>;

// Chi tiết đơn hàng dành cho Admin/Staff.
export interface AdminOrderDetailResponse extends OrderDetailResponse {
  customer: OrderCustomerResponse;
}

// Thống kê tổng quan đơn hàng dành cho Admin/Staff.
export interface AdminOrderStatsResponse {
  totalOrders: number;
  pendingConfirmationOrders: number;
  shippingOrders: number;
  deliveredOrders: number;
  paidOrders: number;
  totalOrderAmount: number;
}

export interface OrderReturnSerialRequest {
  serialId: number;
  disposition: ReturnDisposition;
}

// Request kiểm nhận toàn bộ hàng hoàn từ GHN.
export interface ReviewOrderReturnRequest {
  approved: boolean;
  note: string;
}

export interface OrderReturnReceiveRequest {
  serials: OrderReturnSerialRequest[];
  reason: string;
}

// refund
export type PaymentRefundStatus =
  | 'SUBMITTING'
  | 'PROCESSING'
  | 'SUCCEEDED'
  | 'REJECTED'
  | 'REQUIRES_REVIEW';

export interface PaymentRefundResponse {
  requestId: string;
  transactionRef: string;
  amount: number;
  status: PaymentRefundStatus;
  providerResponseCode: string | null;
  providerTransactionStatus: string | null;
  providerRefundNo: string | null;
  updatedAt: string;
}
