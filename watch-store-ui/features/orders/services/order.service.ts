import { http } from '@/lib/http/http-client';
import type { ProductReview } from '@/features/products/types/product.type';
import type { CreateOrderReturnRequest, CreateProductReviewRequest, OrderReturnRequestResponse } from '../types/order.type';

import type {CreateOrderRequest,CreateOrderResponse, OrderActionResponse, OrderCancelRequest, OrderDetailResponse, OrderFilterParams, OrderPageResponse,} from '../types/order.type';


export const orderService = {
  // Tạo đơn hàng và chống gửi trùng request.
  createOrder: ( payload: CreateOrderRequest, idempotencyKey: string,): Promise<CreateOrderResponse> =>
    http.post<CreateOrderResponse>('/orders', payload, {
      headers: {'Idempotency-Key': idempotencyKey,},
    }),

     // Lấy danh sách đơn hàng của khách hàng hiện tại.
  getOrders: (params: OrderFilterParams = {}): Promise<OrderPageResponse> => {
    const query = new URLSearchParams();
    if (params.page != null) {
      query.set('page', String(params.page));
    }
    if (params.size != null) {
      query.set('size', String(params.size));
    }
    if (params.status) {
      query.set('status', params.status);
    }
    if (params.paymentStatus) {
      query.set('paymentStatus', params.paymentStatus);
    }
    const queryString = query.toString();
    return http.get<OrderPageResponse>(
      `/orders${queryString ? `?${queryString}` : ''}`,
    );
  },

  // Lấy chi tiết đơn hàng của khách hàng hiện tại.
  getOrderDetail: (orderId: string): Promise<OrderDetailResponse> =>
    http.get<OrderDetailResponse>(`/orders/${encodeURIComponent(orderId)}`),

  // Customer hủy đơn hàng của mình.
  cancelOrder: (orderId: string, payload: OrderCancelRequest): Promise<OrderActionResponse> =>
    http.post<OrderActionResponse>(`/orders/${encodeURIComponent(orderId)}/cancel`, payload),

  // Khách hàng xác nhận hoàn thành đơn hàng.
  completeOrder: (orderId: string) =>
    http.post<OrderActionResponse>(
      `/orders/${encodeURIComponent(orderId)}/complete`,
      {},
    ),

  getReturnRequest: (orderId: string): Promise<OrderReturnRequestResponse> =>
    http.get<OrderReturnRequestResponse>(`/orders/${encodeURIComponent(orderId)}/return-request`),

  createReturnRequest: (orderId: string, payload: CreateOrderReturnRequest): Promise<OrderReturnRequestResponse> =>
    http.post<OrderReturnRequestResponse>(`/orders/${encodeURIComponent(orderId)}/return-request`, payload),

  createProductReview: (orderId: string, itemId: number, payload: CreateProductReviewRequest) =>
    http.post<ProductReview>(`/orders/${encodeURIComponent(orderId)}/items/${itemId}/review`, payload),
};
