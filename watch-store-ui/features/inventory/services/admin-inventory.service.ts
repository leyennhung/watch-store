
import { http } from '@/lib/http/http-client';

import type {
  InventoryListParams,
  InventoryProductListResponse,
  InventoryVariantListResponse,
  StockReceipt,
  StockReceiptPage,
  StockReceiptRequest,
  StockReceiptSupplierOption,
} from '../types/inventory-admin.type';

const BASE_URL = '/mgmt/inventory';

function buildQuery(params: InventoryListParams = {}): string {
  const query = new URLSearchParams();

  if (params.keyword?.trim()) {
    query.set('keyword', params.keyword.trim());
  }

  if (params.page !== undefined) {
    query.set('page', String(params.page));
  }

  if (params.size !== undefined) {
    query.set('size', String(params.size));
  }

  const queryString = query.toString();

  return queryString ? `?${queryString}` : '';
}

export const adminInventoryService = {
  receiveStock: (request: StockReceiptRequest) =>
    http.post<StockReceipt>('/inventory/receipts', request),

  getReceiptSuppliers: (signal?: AbortSignal) =>
    http.get<StockReceiptSupplierOption[]>('/inventory/receipts/suppliers', { signal }),

  getReceipts: (page = 0) =>
    http.get<StockReceiptPage>(`/inventory/receipts${buildQuery({ page })}`),

  getReceipt: (id: string) =>
    http.get<StockReceipt>(`/inventory/receipts/${encodeURIComponent(id)}`),

  // GET /api/v1/mgmt/inventory/products
  // Danh sách tồn kho theo sản phẩm
  getProducts: (params: InventoryListParams = {}) =>
    http.get<InventoryProductListResponse>(
      `${BASE_URL}/products${buildQuery(params)}`,
    ),

  // GET /api/v1/mgmt/inventory/products/{productId}/variants
  // Danh sách variant tồn kho của sản phẩm
  getProductVariants: (
    productId: number,
    params: InventoryListParams = {},
  ) =>
    http.get<InventoryVariantListResponse>(
      `${BASE_URL}/products/${productId}/variants${buildQuery(params)}`,
    ),
};
