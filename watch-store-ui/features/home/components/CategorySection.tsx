'use client';

import Link from 'next/link';
import type { CategoryHomeResponse } from '@/features/home/types/home.type';

export default function CategorySection({
  categories,
}: {
  categories: CategoryHomeResponse[];
}) {
  if (categories.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
        Khám phá
      </p>

      <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">
        Danh Mục Sản Phẩm
      </h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/products?category=${category.slug}`}
            className="group rounded-xl border border-stone-200 bg-white p-5 transition hover:border-[#9a7b3c] hover:shadow-md"
          >
            <h3 className="font-semibold text-[#0f1f3d] group-hover:text-[#9a7b3c]">
              {category.name}
            </h3>

            <p className="mt-1 line-clamp-2 text-xs text-stone-500">
              {category.description ||
                'Xem các mẫu đồng hồ thuộc danh mục này.'}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}