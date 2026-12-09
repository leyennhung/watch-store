import { http } from '@/lib/http/http-client';
import type { ProductDetail, ProductReviewPage, ReviewRating } from '@/features/products/types/product.type';

export const productDetailService = {
  getReviews: (slug: string, page: number, size: number, rating?: ReviewRating) => {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (rating !== undefined) query.set('rating', String(rating));

    return http.get<ProductReviewPage>(
      `/products/${encodeURIComponent(slug)}/reviews?${query}`,
      { skipAuth: true },
    );
  },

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
