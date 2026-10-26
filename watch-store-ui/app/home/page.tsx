'use client';

import { useEffect, useState } from 'react';
import { homeService } from '@/features/home/services/homeService';
import type { BrandHomeResponse, CategoryHomeResponse, ProductHomeResponse } from '@/features/home/types/home.type';
import type { Product } from '@/types/watch';

import Hero from '@/components/Hero';
import Configurator from '@/components/Configurator';
import ProductSection from '@/features/home/components/ProductSection';
import CategoryBrandSection from '@/features/home/components/CategoryBrandSection';
import Heritage from '@/components/Heritage';
import Booking from '@/components/Booking';

// Helper mapper an toàn không cần dùng `any`
function mapHomeProductToWatchProduct(item: ProductHomeResponse): Product {
  return {
    id: String(item.id),
    name: item.name,
    slug: item.slug,
    sku: item.slug.toUpperCase(),
    original_price: item.minOriginalPrice,
    sale_price: item.minSalePrice,
    status: item.status,
    images: item.mainImageUrl ? [{ id: 1, url: item.mainImageUrl, type: 'MAIN', sort_order: 0 }] : [],
    movement: { name: 'Automatic', jewel_count: 25 },
    specification: { case_diameter_mm: 40, crystal: 'Sapphire' },
    brand: item.brandName ? { id: '1', name: item.brandName, slug: item.brandSlug || '' } : undefined,
  } as Product;
}

export default function HomePage() {
  const [newArrivals, setNewArrivals] = useState<ProductHomeResponse[]>([]);
  const [configuratorProduct, setConfiguratorProduct] = useState<ProductHomeResponse | null>(null);
  const [brands, setBrands] = useState<BrandHomeResponse[]>([]);
  const [categories, setCategories] = useState<CategoryHomeResponse[]>([]);
  const [loadingHeader, setLoadingHeader] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function initHomeData() {
      try {
        const [arrivalsData, configData, brandsData, categoriesData] = await Promise.all([
          homeService.getNewArrivals(0, 2),
          homeService.getConfiguratorProduct().catch(() => null),
          homeService.getBrands().catch(() => []),
          homeService.getCategories().catch(() => []),
        ]);

        if (isMounted) {
          setNewArrivals(arrivalsData);
          setConfiguratorProduct(configData || arrivalsData[1] || arrivalsData[0] || null);
          setBrands(brandsData);
          setCategories(categoriesData);
        }
      } catch (error) {
        console.error('Lỗi khởi tạo dữ liệu trang chủ:', error);
      } finally {
        if (isMounted) {
          setLoadingHeader(false);
        }
      }
    }

    initHomeData();

    return () => {
      isMounted = false;
    };
  }, []);

  const heroProduct = newArrivals[0] ? mapHomeProductToWatchProduct(newArrivals[0]) : null;
  const cheapestProduct = newArrivals[1]
    ? mapHomeProductToWatchProduct(newArrivals[1])
    : heroProduct;

  return (
    <main>
      {/* 1. Hero Banner */}
      {!loadingHeader && heroProduct && (
        <Hero hero={heroProduct} cheapest={cheapestProduct || heroProduct} />
      )}

      {/* 2. Configurator */}
      {configuratorProduct && (
        <Configurator product={mapHomeProductToWatchProduct(configuratorProduct)} />
      )}

      {/* 3. Danh Mục & Thương Hiệu */}
      {(brands.length > 0 || categories.length > 0) && (
        <CategoryBrandSection brands={brands} categories={categories} />
      )}

      <ProductSection
        title="Sản Phẩm Bán Chạy"
        subtitle="Những mẫu đồng hồ được yêu thích và lựa chọn nhiều nhất."
        fetchFn={(page, size) => homeService.getPopularProducts(page, size)}
        pageSize={8}
      />

      {/* 4. Danh Sách: Sản Phẩm Mới Nhất */}
      <ProductSection
        title="Sản Phẩm Mới Nhất"
        subtitle="Cập nhật những thiết kế đồng hồ mới cập cảng."
        fetchFn={(page, size) => homeService.getNewArrivals(page, size)}
        pageSize={8}
      />

      {/* 5. Khối Di Sản */}
      <Heritage />

      {/* 6. Danh Sách: Sản Phẩm Giảm Giá Hot */}
      <ProductSection
        title="Ưu Đãi Hấp Dẫn"
        subtitle="Những mẫu đồng hồ cao cấp đang có chương trình chiết khấu tốt nhất."
        fetchFn={(page, size) => homeService.getHotDeals(page, size)}
        pageSize={8}
      />

      {/* 7. Danh Sách: Đồng Hồ Nam */}
      <ProductSection
        title="Bộ Sưu Tập Nam"
        subtitle="Kiểu dáng lịch lãm, mạnh mẽ dành riêng cho phái nam."
        fetchFn={(page, size) => homeService.getProductsByGender('MEN', page, size)}
        pageSize={4}
      />

      {/* 8. Khối Đặt Lịch */}
      <Booking />
    </main>
  );
}