import { http } from '@/lib/http/http-client';
import type { BrandHomeResponse,CategoryHomeResponse, ProductHomeResponse} from '../types/home.type';

// export const getProducts = (): Promise<Product[]> => {
//   return http.get<Product[]>(API_ENDPOINTS.PRODUCTS.LIST);
// };
export const homeService = {
   // 1. Sản phẩm mới nhất
  getNewArrivals: (limit = 12) =>
    http.get<ProductHomeResponse[]>(
      `/home/new-products?limit=${limit}`,
    ),

  // 2. Sản phẩm giảm giá
  getHotDeals: () =>
    http.get<ProductHomeResponse[]>(
      '/home/sale-products',
    ),

  // 3. Sản phẩm bán chạy
  getPopularProducts: (limit = 12) =>
    http.get<ProductHomeResponse[]>(
      `/home/popular-products?limit=${limit}`,
    ),

  // 4. Thương hiệu
  getBrands: () =>
    http.get<BrandHomeResponse[]>(
      '/brands/active',
    ),

  // 5. Danh mục
  getCategories: () =>
    http.get<CategoryHomeResponse[]>(
      '/categories/active',
    ),
  // Lấy một sản phẩm cho Configurator
  getConfiguratorProduct: () =>
    http.get<ProductHomeResponse>('/home/configurator'),

};
