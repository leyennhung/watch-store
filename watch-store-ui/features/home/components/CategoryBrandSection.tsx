'use client';

import Link from 'next/link';
import type { BrandHomeResponse, CategoryHomeResponse } from '@/features/home/types/home.type';

export default function CategoryBrandSection({
  brands,
  categories,
}: {
  brands: BrandHomeResponse[];
  categories: CategoryHomeResponse[];
}) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <div className="space-y-16">
        {/* 1. Danh Mục Sản Phẩm */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
            Khám phá
          </p>
          <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">Danh Mục Sản Phẩm</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="group rounded-xl border border-stone-200 bg-white p-5 transition hover:border-[#9a7b3c] hover:shadow-md"
              >
                <h3 className="font-semibold text-[#0f1f3d] group-hover:text-[#9a7b3c]">
                  {c.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-stone-500">
                  {c.description || 'Xem các mẫu đồng hồ thuộc danh mục này.'}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* 2. Thương Hiệu Hàng Đầu (Các Ô Màu Xanh Navy) */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
            Đối tác
          </p>
          <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">Thương Hiệu Hàng Đầu</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {brands.map((b) => (
              <Link
                key={b.id}
                href={`/products?brand=${b.slug}`}
                className="group flex items-center gap-2.5 rounded-lg border border-[#0f1f3d] bg-[#0f1f3d] px-5 py-3 text-xs font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#16305c] hover:border-[#16305c] hover:shadow-md hover:-translate-y-0.5"
              >
                {b.logo && (
                  <img
                    src={b.logo}
                    alt={b.name}
                    className="h-4 w-auto object-contain brightness-0 invert opacity-90 group-hover:opacity-100"
                  />
                )}
                <span className="tracking-wide">{b.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}