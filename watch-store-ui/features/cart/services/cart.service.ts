import { http } from '@/lib/http/http-client';

import type {CartResponse, AddCartItemRequest, UpdateCartItemRequest} from '../types/cart.type';

export const cartService = {
  // GET /api/v1/cart
  getCart: () =>
    http.get<CartResponse>('/cart'),

  // POST /api/v1/cart/items
  addItem: (payload: AddCartItemRequest) =>
    http.post<CartResponse>('/cart/items', payload),

  // PATCH /api/v1/cart/items/{itemId}
  updateItem: (itemId: number, payload: UpdateCartItemRequest,) =>
    http.patch<CartResponse>(`/cart/items/${itemId}`, payload),

  // DELETE /api/v1/cart/items/{itemId}
  removeItem: (itemId: number) =>
    http.delete<CartResponse>(`/cart/items/${itemId}`,),

  // DELETE /api/v1/cart/items
  clearCart: () =>
    http.delete<CartResponse>('/cart/items'),
};