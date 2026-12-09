import { http } from '@/lib/http/http-client';
import { Category } from '../../products/types/product.type';
import { AdminCategory, AdminCategoryRequest } from '../types/category.type';

export const categoryService = {
  // List (customer)
  getCategories: () =>
      http.get<Category[]>('/categories/active', { skipAuth: true }),
  // GET /api/v1/categories
  getAllCategories: () =>
    http.get<AdminCategory[]>('/categories'),

  // GET /api/v1/categories/{id}
  getCategoryById: (id: number) =>
    http.get<AdminCategory>(`/categories/${id}`),

  // POST /api/v1/categories
  createCategory: (payload: AdminCategoryRequest) =>
    http.post<AdminCategory>('/categories', payload),

  // PUT /api/v1/categories/{id}
  updateCategory: (id: number, payload: AdminCategoryRequest) =>
    http.put<AdminCategory>(`/categories/${id}`,payload),

  // DELETE /api/v1/categories/{id}
  deleteCategory: (id: number) =>
    http.delete<void>(`/categories/${id}`),
};
