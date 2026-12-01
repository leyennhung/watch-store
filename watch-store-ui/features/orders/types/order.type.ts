import type {
  PaymentMethod,
  PaymentStatus,
} from '@/features/payment/types/payment.type';
import { OrderSerialResponse } from './order-serial.type';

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

export type WarrantyUnit = 'MONTH' | 'YEAR';
export interface OrderFilterParams {
  page?: number;
  size?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
}
export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
}

// item list
export interface OrderItemResponse {
  orderItemId: number;
  variantId: number;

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

  warrantyDuration?: number | null;
  warrantyUnit?: WarrantyUnit | null;
  warrantyDescription?: string | null;

  serials?: OrderSerialResponse[];
}

// list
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

export type OrderPageResponse = PageResponse<OrderListResponse>;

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

export interface OrderShipmentResponse {
  shipmentId: string;
  provider: string;
  status: string;

  trackingCode?: string | null;

  expectedDeliveryAt?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  returnedAt?: string | null;
  cancelledAt?: string | null;
}

export interface OrderStatusHistoryResponse {
  id: number;
  oldStatus?: OrderStatus | null;
  newStatus: OrderStatus;
  createdAt: string;
}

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
export interface OrderActionResponse {
  orderId: string;
  orderCode: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  confirmedAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  updatedAt: string;
}
