'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ProductHomeResponse } from '@/features/home/types/home.type';
import ProductHomeCard from './ProductHomeCard';

interface ProductSectionProps {
  id?: string;
  title: string;
  subtitle: string;
  fetchFn: (page: number, size: number) => Promise<ProductHomeResponse[]>;
  pageSize?: number;
}

export default function ProductSection({
  id,
  title,
  subtitle,
  fetchFn,
  pageSize = 8,
}: ProductSectionProps) {
  const [products, setProducts] = useState<ProductHomeResponse[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadProducts = useCallback(
    async (pageNum: number) => {
      setLoading(true);
      try {
        const data = await fetchFn(pageNum, pageSize);
        if (!data || data.length === 0) {
          setHasMore(false);
        } else {
          setProducts((prev) => (pageNum === 0 ? data : [...prev, ...data]));
          if (data.length < pageSize) setHasMore(false);
        }
      } catch (err) {
        console.error(`Lỗi tải dữ liệu cho ${title}:`, err);
      } finally {
        setLoading(false);
      }
    },
    [fetchFn, pageSize, title]
  );

  useEffect(() => {
    let isCancelled = false;

    async function initFetch() {
      if (!isCancelled) {
        await loadProducts(0);
      }
    }

    initFetch();

    return () => {
      isCancelled = true;
    };
  }, [loadProducts]);

  return (
    <section id={id} className="mx-auto max-w-6xl px-6 py-16">
      <h2 className="font-display text-3xl text-[#0f1f3d]">{title}</h2>
      <p className="mb-6 mt-2 max-w-xl text-sm text-stone-600">{subtitle}</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => (
          <ProductHomeCard key={p.id} p={p} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 text-center">
          <button
            onClick={() => {
              const nextPage = page + 1;
              setPage(nextPage);
              loadProducts(nextPage);
            }}
            disabled={loading}
            className="rounded border border-[#0f1f3d] px-6 py-2.5 text-xs font-medium text-[#0f1f3d] transition hover:bg-[#0f1f3d] hover:text-white disabled:opacity-50"
          >
            {loading ? 'Đang tải...' : 'Xem thêm sản phẩm'}
          </button>
        </div>
      )}
    </section>
  );
}