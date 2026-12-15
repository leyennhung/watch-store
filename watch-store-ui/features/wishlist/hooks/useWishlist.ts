'use client';

import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { wishlistService } from '../services/wishlist.service';
import type { WishlistItem } from '../types/wishlist.type';

const wishlistKey = (userId: string | null) => ['wishlist', userId] as const;

export function useWishlist(userId: string | null) {
  return useQuery({
    queryKey: wishlistKey(userId),
    queryFn: ({ signal }) => wishlistService.getItems(signal),
    enabled: !!userId,
  });
}

export function useWishlistItem(userId: string | null, productId: number) {
  const queryClient = useQueryClient();
  const queryKey = wishlistKey(userId);
  const mutationKey = ['wishlist-item', userId, productId];
  const pending = useIsMutating({ mutationKey, exact: true }) > 0;
  const mutation = useMutation({
    mutationKey,
    mutationFn: async (saved: boolean) => {
      if (saved) return wishlistService.addItem(productId);
      await wishlistService.removeItem(productId);
      return null;
    },
    onSuccess: async (item) => {
      await queryClient.cancelQueries({ queryKey, exact: true });
      queryClient.setQueryData<WishlistItem[]>(queryKey, previous => {
        if (!previous) return undefined;
        const remaining = previous.filter(row => row.productId !== productId);
        return item ? [item, ...remaining] : remaining;
      });
      if (!queryClient.getQueryData(queryKey)) {
        await queryClient.invalidateQueries({ queryKey, exact: true });
      }
    },
    onError: error => toast.error(error.message || 'Không thể cập nhật danh sách yêu thích.'),
  });

  function setSaved(saved: boolean) {
    if (userId && !queryClient.isMutating({ mutationKey, exact: true })) mutation.mutate(saved);
  }

  return { setSaved, pending };
}
