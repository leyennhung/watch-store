import { http } from '@/lib/http/http-client';
import { Brand } from '../../types/product.type';
import { BrandRequest } from '../../types/product-admin.type';

export const brandService = {
  // Thương hiệu (customer)
  getBrands: () =>
    http.get<Brand[]>( '/brands/active',  { skipAuth: true } ),
  // GET /api/v1/brands
  getAllBrands: () =>
    http.get<Brand[]>('/brands'),

  // GET /api/v1/brands/{slug}
  getBrandBySlug: (slug: string) =>
    http.get<Brand>(
      `/brands/${encodeURIComponent(slug)}`
    ),

  // POST /api/v1/brands
  createBrand: (payload: BrandRequest) =>
    http.post<Brand>('/brands', payload),

  // PUT /api/v1/brands/{id}
  updateBrand: (id: number, payload: BrandRequest) =>
    http.put<Brand>(`/brands/${id}`, payload),

  // DELETE /api/v1/brands/{id}
  deleteBrand: (id: number) =>
    http.delete<void>(`/brands/${id}`),
};
