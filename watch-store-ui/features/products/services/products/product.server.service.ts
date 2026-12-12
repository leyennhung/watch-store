import 'server-only';

import { serverGet } from '@/lib/http/server-http-client';
import type { ProductDetail } from '@/features/products/types/product.type';
import { ProductListParams, ProductListResponse } from '../../types/product.type';

export const productServerService = {

//  Chi tiết sản phẩm theo slug
  getBySlug: (slug: string) =>
    serverGet<ProductDetail>(`/products/${encodeURIComponent(slug)}`,
),

  // Lấy chi tiết sản phẩm theo ID 
  getById: (id: number) =>
    serverGet<ProductDetail>(
      `/products/${id}`,
    ),

};
/**
 * Lấy danh sách sản phẩm.
 * - Không có điều kiện: GET /products
 * - Có điều kiện: GET /products?categoryId=...&brandId=...
 * - Phân trang và sắp xếp do Backend xử lý.
 */
export async function getProducts(params: ProductListParams = {},): Promise<ProductListResponse> {
  const query = new URLSearchParams();

  // Chỉ gửi page và size khi khác giá trị mặc định.
  if (params.page != null && params.page > 0) {
    query.set("page", String(params.page));
  }

  if (params.size != null && params.size !== 15) {
    query.set("size", String(params.size));
  }

  // Tìm kiếm.
  if (params.keyword?.trim()) {
    query.set("keyword", params.keyword.trim());
  }

  // Danh mục, thương hiệu và bộ máy.
  if (params.categoryId != null) {
    query.set("categoryId", String(params.categoryId));
  }

  if (params.brandId != null) {
    query.set("brandId", String(params.brandId));
  }

  if (params.collectionId != null) {
    query.set("collectionId", String(params.collectionId));
  }

  if (params.movementType) {
    query.set("movementType", params.movementType);
  }

  // Khoảng giá.
  if (params.minPrice != null) {
    query.set("minPrice", String(params.minPrice));
  }

  if (params.maxPrice != null) {
    query.set("maxPrice", String(params.maxPrice));
  }

  // Khuyến mãi và tồn kho.
  if (params.discount) {
    query.set("discount", "true");
  }

  if (params.inStock) {
    query.set("inStock", "true");
  }

  // Chỉ gửi sort khi người dùng chọn kiểu sắp xếp khác mặc định.
  if (params.sort && params.sort !== "default" && params.sort !== "newest") {
    query.set("sort", params.sort);
  }

  const search = query.toString();

  return serverGet<ProductListResponse>(
    search ? `/products?${search}` : "/products",
  );

  
}
