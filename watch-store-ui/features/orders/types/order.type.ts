import type {
  PaymentMethod,
  PaymentStatus,
} from '@/features/payment/types/payment.type';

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