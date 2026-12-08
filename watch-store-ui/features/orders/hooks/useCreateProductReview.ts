'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productReviewKeys } from '@/features/products/hooks/useProductReviews';
import { orderService } from '../services/order.service';
import type { CreateProductReviewRequest, OrderItemResponse } from '../types/order.type';
import { orderKeys } from './useOrders';

export function useCreateProductReview(userId: string, orderId: string, item: OrderItemResponse) {
  const queryClient = useQueryClient();
  const detailKey = orderKeys.detail(userId, orderId);

  return useMutation({
    mutationKey: [...detailKey, 'review', item.orderItemId],
    mutationFn: (payload: CreateProductReviewRequest) =>
      orderService.createProductReview(orderId, item.orderItemId, payload),
    retry: false,
    onSuccess: async () => {
      await Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: detailKey }),
        queryClient.invalidateQueries({ queryKey: orderKeys.lists(userId) }),
        queryClient.invalidateQueries({ queryKey: productReviewKeys.product(item.productSlug) }),
      ]);
    },
  });
}
