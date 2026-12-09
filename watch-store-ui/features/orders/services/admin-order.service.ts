import { http } from '@/lib/http/http-client';
import type {AdminOrderFilterParams, AdminOrderPageResponse, AdminOrderDetailResponse, AdminOrderStatsResponse, OrderActionResponse, OrderReturnReceiveRequest, PaymentRefundResponse,} from '../types/order-admin.type';
import type { OrderCancelRequest, OrderReturnRequestResponse } from '../types/order.type';
import type { ReviewOrderReturnRequest } from '../types/order-admin.type';

export const adminOrderService = {
  // Lấy danh sách đơn hàng có phân trang và bộ lọc.
  getOrders: (params: AdminOrderFilterParams = {},): Promise<AdminOrderPageResponse> => {
    const query = new URLSearchParams();

    // Phân trang.
    if (params.page != null) query.set('page', String(params.page));
    if (params.size != null) query.set('size', String(params.size));

    // Tìm kiếm theo mã đơn và thông tin người nhận.
    if (params.q?.trim()) query.set('q', params.q.trim());

    // Lọc theo một hoặc nhiều trạng thái đơn hàng.
    if (params.status) {
      const statuses = Array.isArray(params.status)
        ? params.status
        : [params.status];

      [...new Set(statuses)].forEach(status => query.append('status', status));
    }

    // Lọc theo thông tin thanh toán.
    if (params.paymentMethod) query.set('paymentMethod', params.paymentMethod);
    if (params.paymentStatus) query.set('paymentStatus', params.paymentStatus);
    if (params.returnRequestStatus) query.set('returnRequestStatus', params.returnRequestStatus);

    // Lọc theo tài khoản khách hàng.
    if (params.userId) query.set('userId', params.userId);

    // Lọc theo khoảng thời gian đặt hàng.
    if (params.fromDate) query.set('fromDate', params.fromDate);
    if (params.toDate) query.set('toDate', params.toDate);

    // Sắp xếp danh sách đơn hàng.
    if (params.sort) query.set('sort', params.sort);

    const queryString = query.toString();

    return http.get<AdminOrderPageResponse>(
      `/mgmt/orders${queryString ? `?${queryString}` : ''}`,
    );
  },

  // Lấy chi tiết đơn hàng theo ID.
  getOrderDetail: (orderId: string): Promise<AdminOrderDetailResponse> =>
    http.get<AdminOrderDetailResponse>(
      `/mgmt/orders/${encodeURIComponent(orderId)}`,
    ),

    // Lấy thống kê tổng quan đơn hàng.
  getOrderStats: (): Promise<AdminOrderStatsResponse> =>
    http.get<AdminOrderStatsResponse>(`/mgmt/orders/stats`),

  // Admin/Staff xác nhận đơn hàng.
    confirmOrder: (orderId: string): Promise<OrderActionResponse> =>
    http.post<OrderActionResponse>(`/mgmt/orders/${encodeURIComponent(orderId)}/confirm`, {}),

    // Admin/Staff hủy đơn hàng.
    cancelOrder: (orderId: string, payload: OrderCancelRequest): Promise<OrderActionResponse> =>
    http.post<OrderActionResponse>(`/mgmt/orders/${encodeURIComponent(orderId)}/cancel`, payload),

    // Hoàn thành đơn hàng dành cho Admin/Staff.
    completeOrder: (orderId: string) =>
      http.post<OrderActionResponse>(
        `/mgmt/orders/${encodeURIComponent(orderId)}/complete`,
        {},
      ),
  // Admin/Staff kiểm nhận toàn bộ hàng hoàn từ GHN.
    receiveReturn: (orderId: string, payload: OrderReturnReceiveRequest): Promise<OrderActionResponse> =>
      http.post<OrderActionResponse>(`/mgmt/orders/${encodeURIComponent(orderId)}/returns/receive`, payload),

  getReturnRequest: (orderId: string): Promise<OrderReturnRequestResponse> =>
    http.get<OrderReturnRequestResponse>(`/mgmt/orders/${encodeURIComponent(orderId)}/return-request`),

  reviewReturnRequest: (orderId: string, payload: ReviewOrderReturnRequest): Promise<OrderReturnRequestResponse> =>
    http.patch<OrderReturnRequestResponse>(`/mgmt/orders/${encodeURIComponent(orderId)}/return-request`, payload),

  receiveCustomerReturn: (orderId: string, payload: OrderReturnReceiveRequest): Promise<OrderActionResponse> =>
    http.post<OrderActionResponse>(`/mgmt/orders/${encodeURIComponent(orderId)}/return-request/receive`, payload),

  syncReturnShipment: (orderId: string): Promise<OrderReturnRequestResponse> =>
    http.post<OrderReturnRequestResponse>(`/mgmt/orders/${encodeURIComponent(orderId)}/return-request/shipment/sync`),

    // hoàn tiền thủ công
     refund(transactionRef: string): Promise<PaymentRefundResponse> {
    return http.post<PaymentRefundResponse>(
      `/mgmt/payments/${encodeURIComponent(transactionRef)}/refund`,
    );
  },
};
