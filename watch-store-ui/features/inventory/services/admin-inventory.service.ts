
import { http } from '@/lib/http/http-client';

import type {
  InventoryListParams,
  InventoryProductListResponse,
  InventoryVariantListResponse,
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
