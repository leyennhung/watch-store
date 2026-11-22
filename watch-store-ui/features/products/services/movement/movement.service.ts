import { http } from '@/lib/http/http-client';
import { Movement } from '../../types/product.type';
import { AdminMovement, MovementRequest } from '../../types/product-admin.type';

export const movementService = {
  getMovements: () =>
      http.get<Movement[]>('/movements', { skipAuth: true }),

   getAllMovements: () =>
    http.get<AdminMovement[]>('/movements'),

   // GET /api/v1/movements/{id}
  getMovementById: (id: number) =>
    http.get<AdminMovement>(`/movements/${id}`),

  // POST /api/v1/movements
  createMovement: (payload: MovementRequest) =>
    http.post<AdminMovement>('/movements', payload),

  // PUT /api/v1/movements/{id}
  updateMovement: (id: number, payload: MovementRequest) =>
    http.put<AdminMovement>(`/movements/${id}`, payload),

  // DELETE /api/v1/movements/{id}
  deleteMovement: (id: number) =>
    http.delete<void>(`/movements/${id}`),
};
