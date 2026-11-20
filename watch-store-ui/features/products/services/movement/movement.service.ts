import { http } from '@/lib/http/http-client';
import { Movement } from '../../types/product.type';

export const movementCategory = {
  getMovements: () =>
      http.get<Movement[]>('/movements', { skipAuth: true }),

};
