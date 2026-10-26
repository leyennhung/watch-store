import { http } from '@/lib/http/http-client';
import type {
  BrandHomeResponse,
  CategoryHomeResponse,
  ProductHomeResponse,
} from '../types/home.type';

export const homeService = {
  // 1. Lấy danh sách sản phẩm mới nhất
  getNewArrivals: (page = 0, size = 8) =>
    http.get<ProductHomeResponse[]>(
      `/products/new-arrivals?page=${page}&size=${size}`,
    ),

  // 2. Lấy danh sách sản phẩm giảm giá
  getHotDeals: (page = 0, size = 8) =>
    http.get<ProductHomeResponse[]>(
      `/products/hot-deals?page=${page}&size=${size}`,
    ),

  // 3. Lấy danh sách sản phẩm phổ biến
  getPopularProducts: (page = 0, size = 8) =>
    http.get<ProductHomeResponse[]>(
      `/products/popular?page=${page}&size=${size}`,
    ),

  // 4. Lấy sản phẩm theo giới tính
  getProductsByGender: (
    gender: 'MEN' | 'WOMEN' | 'UNISEX',
    page = 0,
    size = 8,
  ) =>
    http.get<ProductHomeResponse[]>(
      `/products/by-gender?gender=${encodeURIComponent(gender)}&page=${page}&size=${size}`,
    ),

  // 5. Lấy một sản phẩm cho Configurator
  getConfiguratorProduct: () =>
    http.get<ProductHomeResponse>('/products/configurator'),

  // 6. Lấy danh sách thương hiệu
  getBrands: () =>
    http.get<BrandHomeResponse[]>('/brands'),

  // 7. Lấy danh sách danh mục
  getCategories: () =>
    http.get<CategoryHomeResponse[]>('/categories'),

  // 8. Lấy cây danh mục cho Header / Menu
  getCategoryTree: () =>
    http.get<CategoryHomeResponse[]>('/categories/tree'),
};
