import { http } from '@/lib/http/http-client';

import type {
  PaymentResponse,
} from '../types/payment.type';


export const paymentService = {
  getPaymentUrl: (orderId: string) =>
    http.post<PaymentResponse>(
      `/orders/${encodeURIComponent(orderId)}/payments/vnpay`,
    ),

  getPaymentStatus: (orderId: string) =>
    http.get<PaymentResponse>(
      `/orders/${encodeURIComponent(orderId)}/payments`,
    ),
};