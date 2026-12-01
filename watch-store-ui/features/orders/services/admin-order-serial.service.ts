import { http } from '@/lib/http/http-client';
import type { PageResponse } from '../types/order.type';
import type {
  OrderSerialResponse,
  OrderItemSerialResponse,
  OrderSerialAssignRequest,
  OrderSerialFilterParams,
} from '../types/order-serial.type';

// Đường dẫn chung cho nghiệp vụ serial của OrderItem.
function basePath(orderId: string, itemId: number) {
  return `/mgmt/orders/${encodeURIComponent(orderId)}/items/${itemId}`;
}

export const adminOrderSerialService = {

  // Lấy danh sách serial khả dụng theo variant.
  getAvailableSerials(
    orderId: string,
    itemId: number,
    params: OrderSerialFilterParams = {},
  ): Promise<PageResponse<OrderSerialResponse>> {
    const query = new URLSearchParams({
      page: String(params.page ?? 0),
      size: String(params.size ?? 10),
    });

    if (params.q?.trim()) {
      query.set('q', params.q.trim());
    }

    return http.get<PageResponse<OrderSerialResponse>>(
      `${basePath(orderId, itemId)}/available-serials?${query}`,
    );
  },

  // Lấy danh sách serial đã phân bổ.
  getAssignedSerials(
    orderId: string,
    itemId: number,
  ): Promise<OrderItemSerialResponse> {
    return http.get<OrderItemSerialResponse>(
      `${basePath(orderId, itemId)}/serials`,
    );
  },

  // Gán một hoặc nhiều serial cho dòng sản phẩm.
  assignSerials(
    orderId: string,
    itemId: number,
    payload: OrderSerialAssignRequest,
  ): Promise<OrderItemSerialResponse> {
    return http.post<OrderItemSerialResponse>(
      `${basePath(orderId, itemId)}/serials`,
      payload,
    );
  },

  // Thu hồi serial khỏi dòng sản phẩm.
  releaseSerial(
    orderId: string,
    itemId: number,
    serialId: number,
    reason = 'Thay đổi serial phân bổ',
  ): Promise<OrderItemSerialResponse> {
    const query = new URLSearchParams({ reason });

    return http.delete<OrderItemSerialResponse>(
      `${basePath(orderId, itemId)}/serials/${serialId}?${query}`,
    );
  },
};