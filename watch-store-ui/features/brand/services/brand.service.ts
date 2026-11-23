import { http } from '@/lib/http/http-client';
import { AdminMediaUploadResponse, Brand, BrandRequest } from '../types/brand.type';


export const brandService = {
  // Thương hiệu (customer)
  getBrands: () =>
    http.get<Brand[]>( '/brands/active',  { skipAuth: true } ),
  // GET /api/v1/mgmt/brands
  getAllBrands: () =>
    http.get<Brand[]>('/mgmt/brands'),

  // GET /api/v1/brands/{slug}
  getBrandBySlug: (slug: string) =>
    http.get<Brand>(
      `/brands/${encodeURIComponent(slug)}`
    ),

  // POST /api/v1/brands
  createBrand: (payload: BrandRequest) =>
    http.post<Brand>('/mgmt/brands', payload),

  // PUT /api/v1/brands/{id}
  updateBrand: (id: number, payload: BrandRequest) =>
    http.put<Brand>(`/mgmt/brands/${id}`, payload),

  // DELETE /api/v1/brands/{id}
  deleteBrand: (id: number) =>
    http.delete<void>(`/mgmt/brands/${id}`),

    // UPLOAD CLOUDINARY
      uploadImage: ( file: File): Promise<AdminMediaUploadResponse> => {
        const formData = new FormData();
        formData.append("file", file);
        return http.post<AdminMediaUploadResponse>(
          `/mgmt/brands/upload`, formData);
      },
};
