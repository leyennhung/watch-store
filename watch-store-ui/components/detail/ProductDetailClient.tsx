'use client';
import { useCallback, useState } from 'react';
import type {ProductDetail, ProductVariant,} from '@/features/products/types/product.type';
import Gallery from '@/components/detail/Gallery';
import BuyBox from '@/components/detail/BuyBox';

type Props = {
  product: ProductDetail;
};

export default function ProductDetailClient({ product }: Props) {
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);

  const handleVariantChange = useCallback(
    (variant: ProductVariant | null) => {
      setSelectedVariantId(variant?.id ?? null);
    },
    []
  );

   const benefits = [
    {
      icon: '🛡️',
      title: 'Sản phẩm chính hãng',
      description: 'Nhập khẩu chính ngạch',
    },
    {
      icon: '🚚',
      title: 'Giao hàng nhanh',
      description: 'Nội thành 2h - Toàn quốc',
    },
    {
      icon: '📦',
      title: 'Đổi trả dễ dàng',
      description: 'Theo chính sách WatchStore',
    },
    {
      icon: '🎧',
      title: 'Tư vấn tận tình',
      description: 'Hỗ trợ trước & sau mua hàng',
    },
  ];

  return (
    <div>
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
      <div>
        <Gallery
            key={selectedVariantId ?? 'default'}
            images={product.images}
            name={product.name}
            selectedVariantId={selectedVariantId}
            />
      </div>

      <div>
        <BuyBox
          p={product}
          onVariantChange={handleVariantChange}
        />
      </div>
    </div>

    {/* // Quyền lợi */}
      <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-2xl border border-stone-200 bg-white sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map((item, index) => (
          <div
            key={item.title}
            className={`
              flex items-center gap-4 px-5 py-5 lg:px-4
              ${index !== 0 ? 'border-t border-stone-200 sm:border-t-0' : ''}
              ${index % 2 !== 0 ? 'sm:border-l sm:border-stone-200' : ''}
              ${index > 1 ? 'lg:border-t-0' : ''}
              ${index !== 0 ? 'lg:border-l lg:border-stone-200' : ''}
            `}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-50 text-2xl">
              {item.icon}
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-stone-900">
                {item.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>  
  );
}
