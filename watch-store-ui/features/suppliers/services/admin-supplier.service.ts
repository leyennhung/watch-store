import { http } from '@/lib/http/http-client';
import type { Supplier, SupplierRequest } from '../types/supplier.type';

export const adminSupplierService = {
  getAll: (signal?: AbortSignal) => 
    http.get<Supplier[]>('/mgmt/suppliers', { signal }),

  create: (request: SupplierRequest) => 
    http.post<Supplier>('/mgmt/suppliers', request),

  update: (id: number, request: SupplierRequest) => 
    http.put<Supplier>('/mgmt/suppliers' + '/' + id, request),

  delete: (id: number) => 
    http.delete<void>('/mgmt/suppliers' + '/' + id),
};
