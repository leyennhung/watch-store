import { http } from '@/lib/http/http-client';

import type {CreateOrderRequest,CreateOrderResponse,} from '../types/order.type';

const BASE_URL = '/orders';

export const orderService = {
  // Tạo đơn hàng và chống gửi trùng request.
  createOrder: (
    payload: CreateOrderRequest,
    idempotencyKey: string,
  ): Promise<CreateOrderResponse> =>
    http.post<CreateOrderResponse>(BASE_URL, payload, {
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
    }),
};