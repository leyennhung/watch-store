'use client';
import { useMemo, useState } from 'react';
import type { Product } from '@/types/watch';
import ProductCard from './ProductCard';

export default function ProductGrid({ products }: { products: Product[] }) {
  const tabs = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => p.categories?.forEach((c) => map.set(c.id, c.name)));
    return [...map].map(([id, name]) => ({ id, name }));
  }, [products]);
  const [active, setActive] = useState('all');
  const list = active === 'all' ? products : products.filter((p) => p.categories?.some((c) => c.id === active));

  return (
    <>
      <div className="flex flex-wrap gap-2" role="tablist">
        {[{ id: 'all', name: 'Tất cả' }, ...tabs].map((t) => (
          <button key={t.id} role="tab" aria-selected={active === t.id} onClick={() => setActive(t.id)}
            className={`rounded-full border px-4 py-1.5 text-xs ${active === t.id ? 'border-[#0f1f3d] bg-[#0f1f3d] text-white' : 'border-stone-300 text-stone-600'}`}>
            {t.name}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </>
  );
}