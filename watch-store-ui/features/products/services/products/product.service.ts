import { http } from '@/lib/http/http-client';
import type { ProductDetail } from '@/features/products/types/product.type';

export const productDetailService = {
  // Lấy chi tiết sản phẩm theo slug
  getBySlug: (slug: string) =>
    http.get<ProductDetail>(
      `/products/${encodeURIComponent(slug)}`,
    ),

  // Lấy chi tiết sản phẩm theo ID 
  getById: (id: number) =>
    http.get<ProductDetail>(
      `/mgmt/products/${id}`,
    ),
};