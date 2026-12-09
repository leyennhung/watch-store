import { http } from '@/lib/http/http-client';
import type { WishlistItem } from '../types/wishlist.type';

const itemsPath = '/wishlist/items';

export const wishlistService = {
  getItems: (signal?: AbortSignal) => http.get<WishlistItem[]>('/wishlist', { signal }),
  addItem: (id: number) => http.put<WishlistItem>(itemsPath + '/' + id),
  removeItem: (id: number) => http.delete<void>(itemsPath + '/' + id),
};
