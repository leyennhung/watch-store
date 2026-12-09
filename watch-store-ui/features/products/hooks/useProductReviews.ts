'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { productDetailService } from '../services/products/product.service';
import type { ReviewRating } from '../types/product.type';

export const productReviewKeys = {
  product: (slug: string) => ['product-reviews', slug] as const,
};

export function useProductReviewPreview(slug: string) {
  return useQuery({
    queryKey: [...productReviewKeys.product(slug), 'preview'],
    queryFn: () => productDetailService.getReviews(slug, 0, 3),
  });
}

export function useProductReviewList(slug: string, rating?: ReviewRating) {
  return useInfiniteQuery({
    queryKey: [...productReviewKeys.product(slug), 'list', rating ?? 'all'],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => productDetailService.getReviews(slug, pageParam, 10, rating),
    getNextPageParam: page =>
      (page.page + 1) * page.size < page.totalElements ? page.page + 1 : undefined,
  });
}
