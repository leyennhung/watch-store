import { http } from '@/lib/http/http-client';
import type {ShippingOptionsRequest, ShippingOptionResponse,} from '../types/shipping.type';
import type { CheckoutPreviewRequest,CheckoutPreviewResponse,} from '../types/checkout.type';

const BASE_URL = '/checkout';

export const checkoutService = {
  // Lấy các phương thức và phí vận chuyển khả dụng.
  getShippingOptions: (
    payload: ShippingOptionsRequest,
  ): Promise<ShippingOptionResponse[]> =>
    http.post<ShippingOptionResponse[]>(
      `${BASE_URL}/shipping-options`,
      payload,
    ),

  // Tính toán đơn hàng và tạo báo giá Checkout.
  preview: (
    payload: CheckoutPreviewRequest,
  ): Promise<CheckoutPreviewResponse> =>
    http.post<CheckoutPreviewResponse>(
      `${BASE_URL}/preview`,
      payload,
    ),
};