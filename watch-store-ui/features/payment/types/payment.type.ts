export type PaymentMethod = 'COD' | 'VNPAY';

export type PaymentStatus =
  | 'UNPAID'
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'REFUND_PENDING'
  | 'PARTIALLY_REFUNDED'
  | 'REFUNDED';

// Thông tin giao dịch thanh toán của đơn hàng.
export interface PaymentResponse {
  paymentId: string;
  orderId: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  transactionRef: string;
  amount: number;
  currency: string;
  paymentUrl: string | null;
  expiresAt: string | null;
  paidAt: string | null;
}