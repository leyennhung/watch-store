import { http } from "@/lib/http/http-client";

import type {
  AdminProductCreateRequest,
  AdminProductDetail,
  AdminProductListResponse,
  AdminMediaUploadResponse,
  ProductStatsResponse,
  AdminProductListParams,
  AdminProductUpdateRequest,
} from "@/features/products/types/product-admin.type";

export const adminProductService = {
  // LIST 
    
getProducts: (params: AdminProductListParams = {}): Promise<AdminProductListResponse> => {
    const query = new URLSearchParams();

    if (params.page != null && params.page > 0) query.set('page', String(params.page));
    if (params.size != null && params.size !== 15) query.set('size', String(params.size));
    if (params.keyword?.trim()) query.set('keyword', params.keyword.trim());
    if (params.status) query.set('status', params.status);
    if (params.sort && params.sort !== 'default') query.set('sort', params.sort);
    if (params.brandId != null) query.set('brandId', String(params.brandId));
    if (params.categoryId != null) query.set('categoryId', String(params.categoryId));
    if (params.collectionId != null) query.set('collectionId', String(params.collectionId));
    if (params.movementType) query.set('movementType', params.movementType);
    if (params.minPrice != null) query.set('minPrice', String(params.minPrice));
    if (params.maxPrice != null) query.set('maxPrice', String(params.maxPrice));
    if (params.discount != null) query.set('discount', String(params.discount));
    if (params.inStock != null) query.set('inStock', String(params.inStock));

    const search = query.toString();

    return http.get<AdminProductListResponse>(
        search ? `/mgmt/products?${search}` : '/mgmt/products'
    );
    },


    // STATS
    getProductStats: (): Promise<ProductStatsResponse> =>
        http.get<ProductStatsResponse>('/mgmt/products/stats'),

  // DETAIL
  getProductById: (id: number): Promise<AdminProductDetail> =>
    http.get<AdminProductDetail>(
        `/mgmt/products/${id}`),

  // CREATE
  createProduct: (payload: AdminProductCreateRequest): Promise<AdminProductDetail> =>
    http.post<AdminProductDetail>(
      `/mgmt/products`, payload),

      // UPDATE
  updateProduct: (id: number, payload: AdminProductUpdateRequest): Promise<AdminProductDetail> =>
    http.put<AdminProductDetail>(`/mgmt/products/${id}`, payload,),
  
  // DELETE - Soft delete
  deleteProduct: (id: number): Promise<void> =>
    http.delete<void>(`/mgmt/products/${id}`),

  // UPLOAD CLOUDINARY
  uploadImage: ( file: File): Promise<AdminMediaUploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    return http.post<AdminMediaUploadResponse>(
      `/mgmt/products/upload`, formData);
  },
};