import { http } from '@/lib/http/http-client';
import type { Supplier, SupplierRequest } from '../types/supplier.type';

export const adminSupplierService = {
  getAll: (signal?: AbortSignal) => 
    http.get<Supplier[]>('/mgmn/suppliers', { signal }),

  create: (request: SupplierRequest) => 
    http.post<Supplier>('/mgmn/suppliers', request),

  update: (id: number, request: SupplierRequest) => 
    http.put<Supplier>('/mgmn/suppliers' + '/' + id, request),

  delete: (id: number) => 
    http.delete<void>('/mgmn/suppliers' + '/' + id),
};
