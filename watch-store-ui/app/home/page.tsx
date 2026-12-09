'use client';

import { useEffect, useState } from 'react';
import { homeService } from '@/features/home/services/homeService';
import type { BrandHomeResponse, CategoryHomeResponse} from '@/features/home/types/home.type';
import Hero from '@/features/home/components/Hero';
import Heritage from '@/features/home/components/Heritage';
import CategorySection from '@/features/home/components/CategorySection';
import BrandSection from '@/features/home/components/BrandSection';
import ProductSection from '@/features/home/components/ProductSection';
import Warranty from '@/features/home/components/Warranty';

export default function HomePage() {
  const [brands, setBrands] = useState<BrandHomeResponse[]>([]);
  const [categories, setCategories] = useState<CategoryHomeResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadHomeData() {
      try {
        const [brandsData, categoriesData] = await Promise.all([
          homeService.getBrands().catch(() => []),
          homeService.getCategories().catch(() => []),
        ]);

        if (isMounted) {
          setBrands(brandsData);
          setCategories(categoriesData);
        }
      } catch (error) {
        console.error('Lỗi tải dữ liệu trang chủ:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadHomeData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main>
      {/* 1. Banner */}
      <Hero />

       {/* 2. Configurator */}
      {/* {configuratorProduct && (
        <Configurator product={mapHomeProductToWatchProduct(configuratorProduct)} />
      )} */}

      {/* 2. Danh mục */}
      {!loading && <CategorySection categories={categories} />}

      {/* 3. Sản phẩm mới nhất */}
      <ProductSection
        title="Sản Phẩm Mới Nhất"
        subtitle="Khám phá những thiết kế đồng hồ mới nhất tại cửa hàng."
        fetchFn={(_page, size) =>
          homeService.getNewArrivals(size)
        }
        pageSize={8}
      />

      {/* 4. Sản phẩm phổ biến */}
      <ProductSection
        title="Sản Phẩm Phổ Biến"
        subtitle="Những mẫu đồng hồ được khách hàng quan tâm."
        fetchFn={(_page, size) =>
          homeService.getPopularProducts(size)
        }
        pageSize={8}
      />

      {/* 5. Khối di sản */}
      <Heritage />

      {/* 6. Sản phẩm giảm giá */}
      <ProductSection
        title="Ưu Đãi Hấp Dẫn"
        subtitle="Khám phá các mẫu đồng hồ đang có chương trình giảm giá."
        fetchFn={(_page, _size) =>
          homeService.getHotDeals()
        }
        pageSize={8}
      />

      {/* 7. Thương hiệu */}
      {!loading && <BrandSection brands={brands} />}

      {/* 8. Hậu mãi */}
      <Warranty />
    </main>
  );
}