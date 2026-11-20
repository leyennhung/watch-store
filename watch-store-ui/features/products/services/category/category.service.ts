import { http } from '@/lib/http/http-client';
import { Category } from '../../types/product.type';

export const categoryService = {
  getCategories: () =>
      http.get<Category[]>('/categories/active', { skipAuth: true }),

};
