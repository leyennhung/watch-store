import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ProductDetail } from '../../types/product.type';
import { getRelatedProducts } from '../../services/products/related-product.server.service';
import ProductCard from '../list/ProductCard';

export default async function Related({ product }: { product: ProductDetail }) {
  const items = await getRelatedProducts(product);
  if (items.length === 0) return null;

  const categoryId = product.categories?.[0]?.id;
  const browseHref = categoryId != null ? `/products?categoryId=${categoryId}` : '/products';

  return (
    <section aria-labelledby="related-products-title" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="related-products-title" className="font-display text-2xl text-[#0f1f3d] sm:text-3xl">
          Sản phẩm tương tự
        </h2>
        <Link href={browseHref} className="inline-flex items-center gap-2 text-sm font-semibold text-[#775921] hover:underline hover:underline-offset-4">
          Xem thêm sản phẩm <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(item => (
          <li key={item.id} className="min-w-0">
            <ProductCard product={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
