import type {
  PaymentMethod,
  PaymentStatus,
} from '@/features/payment/types/payment.type';

import type { OrderSerialResponse } from './order-serial.type';
import type { OrderShipmentResponse } from '@/features/shipping/types/shipment.type';

export type { OrderShipmentResponse } from '@/features/shipping/types/shipment.type';

// Trạng thái đơn hàng.
export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PENDING_CONFIRMATION'
  | 'CONFIRMED'
  | 'SHIPPING'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'RETURNING'
  | 'RETURNED';

// Đơn vị thời gian bảo hành.
export type WarrantyUnit = 'MONTH' | 'YEAR';

// Request tạo đơn hàng.
export interface CreateOrderRequest {
  quoteToken: string;
  note?: string | null;
}

// Response sau khi tạo đơn hàng.
export interface CreateOrderResponse {
  orderId: string;
  orderCode: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  paymentUrl: string | null;
  expiresAt: string | null;
}

// Bộ lọc danh sách đơn hàng Customer.
export interface OrderFilterParams {
  page?: number;
  size?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
}

// Response phân trang dùng chung.
export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
}

// Thông tin sản phẩm trong đơn hàng.
export interface OrderItemResponse {
  orderItemId: number;
  variantId: number;
  canReview?: boolean;
  reviewId?: number | null;

  productName: string;
  productSlug: string;
  sku: string;
  imageUrl?: string | null;

  attributes: Record<string, unknown>[];

  originalPrice: number;
  salePrice?: number | null;
  unitPrice: number;
  quantity: number;
  subtotal: number;

  // Chính sách bảo hành tại thời điểm đặt hàng.
  warrantyDuration?: number | null;
  warrantyUnit?: WarrantyUnit | null;
  warrantyDescription?: string | null;

  // Serial, bảo hành và kết quả kiểm nhận hàng hoàn.
  serials?: OrderSerialResponse[];
}

// Thông tin đơn hàng trong danh sách Customer.
export interface OrderListResponse {
  orderId: string;
  orderCode: string;

  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;

  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;

  totalQuantity: number;
  items: OrderItemResponse[];

  expiresAt?: string | null;
  createdAt: string;
}

// Response danh sách đơn hàng có phân trang.
export type OrderPageResponse = PageResponse<OrderListResponse>;

// Thông tin người nhận hàng.
export interface OrderRecipientResponse {
  fullName: string;
  phone: string;
  email?: string | null;
  provinceId: number;
  districtId: number;
  wardCode: string;
  provinceName: string;
  districtName: string;
  wardName: string;
  addressDetail: string;
  fullAddress: string;
}

// Thông tin thanh toán và hoàn tiền.
export interface OrderPaymentResponse {
  paymentId: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  refundedAmount: number;
  currency: string;
  transactionRef: string;
  providerTransactionNo?: string | null;
  bankCode?: string | null;
  paidAt?: string | null;
  expiresAt?: string | null;
  refundedAt?: string | null;
  createdAt: string;
}

// Lịch sử chuyển trạng thái đơn hàng.
export interface OrderStatusHistoryResponse {
  id: number;
  oldStatus?: OrderStatus | null;
  newStatus: OrderStatus;
  createdAt: string;
}

// Chi tiết đơn hàng dùng chung cho Admin và Customer.
export interface OrderDetailResponse extends OrderListResponse {
  recipient: OrderRecipientResponse;
  shippingServiceId: number;
  customerNote?: string | null;
  cancellationReason?: string | null;
  payments: OrderPaymentResponse[];
  shipments: OrderShipmentResponse[];
  statusHistory: OrderStatusHistoryResponse[];
  confirmedAt?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  updatedAt: string;
}

// Request hủy đơn hàng.
export interface OrderCancelRequest {
  reason: string;
}

// Kết quả thực hiện thao tác cập nhật đơn hàng.
export type OrderReturnRequestStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'RECEIVED';

export interface CreateOrderReturnRequest {
  reason: string;
}

export interface OrderReturnRequestResponse {
  orderId: string;
  status: OrderReturnRequestStatus;
  reason: string;
  reviewNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
  receivedAt: string | null;
  pickupAddress: string | null;
  returnTrackingCode: string | null;
  returnShippingStatus: string | null;
}

export interface CreateProductReviewRequest {
  rating: import('@/features/products/types/product.type').ReviewRating;
  comment: string;
}

export interface OrderActionResponse {
  orderId: string;
  orderCode: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  confirmedAt?: string | null;
  deliveredAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  updatedAt: string;
}
