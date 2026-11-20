'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ProductHomeCard from '@/features/home/components/ProductHomeCard';
import type { ProductHomeResponse } from '@/features/home/types/home.type';

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  fetchFn: (
    page: number,
    size: number,
  ) => Promise<ProductHomeResponse[]>;
  pageSize?: number;
}

export default function ProductSection({
  title,
  subtitle,
  fetchFn,
  pageSize = 8,
}: ProductSectionProps) {
  const [products, setProducts] = useState<ProductHomeResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Giữ tham chiếu fetchFn mới nhất mà không khiến effect gọi API lặp.
  const fetchFnRef = useRef(fetchFn);

  useEffect(() => {
    fetchFnRef.current = fetchFn;
  }, [fetchFn]);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      setLoading(true);
      setError(false);

      try {
        const data = await fetchFnRef.current(0, pageSize);

        if (isMounted) {
          setProducts(data ?? []);
        }
      } catch (err) {
        console.error(`Lỗi tải sản phẩm "${title}":`, err);

        if (isMounted) {
          setError(true);
          setProducts([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [pageSize, title]);

  return (
    <section className="py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="mb-8 flex flex-col items-center text-center">
          <h2 className="text-2xl font-bold uppercase tracking-wide text-stone-900 md:text-3xl">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-3 max-w-2xl text-sm text-stone-500 md:text-base">
              {subtitle}
            </p>
          )}

          <div className="mt-4 h-1 w-16 bg-amber-700" />
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: pageSize }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-lg bg-stone-100"
              >
                <div className="aspect-square bg-stone-200" />

                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 rounded bg-stone-200" />
                  <div className="h-4 w-1/2 rounded bg-stone-200" />
                  <div className="h-5 w-2/3 rounded bg-stone-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-10 text-center">
            <p className="text-sm text-red-600">
              Không thể tải sản phẩm. Vui lòng thử lại sau.
            </p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && products.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-sm text-stone-500">
              Hiện chưa có sản phẩm để hiển thị.
            </p>
          </div>
        )}

        {/* Product list */}
        {!loading && !error && products.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductHomeCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>

            {/* View all products */}
            <div className="mt-10 flex justify-center">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-stone-800 px-6 py-3 text-sm font-medium text-stone-800 transition-colors duration-200 hover:bg-stone-800 hover:text-white"
              >
                Xem tất cả sản phẩm
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}