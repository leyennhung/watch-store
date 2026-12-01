import type { CartItem } from '@/features/cart/types/cart.type';
import type { PaymentMethod } from '@/features/payment/types/payment.type';
import type {ShippingAddressRequest, ShippingOptionsRequest,} from './shipping.type';

// Request xem trước đơn hàng.
export interface CheckoutPreviewRequest extends ShippingOptionsRequest {
  shippingServiceId: number;
  paymentMethod: PaymentMethod;
}

// Kết quả tính toán đơn hàng trước khi đặt.
export interface CheckoutPreviewResponse {
  items: CartItem[];
  totalItems: number;
  totalQuantity: number;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  purchasable: boolean;
  quoteToken: string;
  expiresAt: string;
}

// Dữ liệu form Checkout phía Frontend.
export interface CheckoutFormData {
  address: ShippingAddressRequest;
  shippingServiceId: number | null;
  paymentMethod: PaymentMethod;
  note: string;
}