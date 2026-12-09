import Link from 'next/link';
import { CartItem } from '../../cart/types/cart.type';
import { formatVND } from '../../../lib/format';

interface CheckoutItemsProps {
  items: CartItem[];
}

export default function CheckoutItems({ items }: CheckoutItemsProps) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-[#0f1f3d]">Sản phẩm đặt mua</h2>
        <Link href="/cart" className="text-[11px] text-[#9a7b3c] hover:underline">
          Chỉnh sửa
        </Link>
      </div>

      <div className="mt-4 divide-y divide-stone-100">
        {items.map(item => (
          <article key={item.id} className="flex gap-3 py-4">
            <Link
              href={`/products/${encodeURIComponent(item.productSlug)}`}
              className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100"
            >
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.productName} className="h-full w-full object-contain" />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] text-stone-400">
                  Chưa có ảnh
                </div>
              )}
            </Link>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase text-[#9a7b3c]">{item.sku}</p>

              <Link href={`/products/${encodeURIComponent(item.productSlug)}`} className="font-display text-base text-[#0f1f3d]">
                {item.productName}
              </Link>

              {item.attributes.length > 0 && (
                <p className="mt-1 text-[10px] text-stone-500">
                  {item.attributes.map(attribute =>
                    `${attribute.attributeName}: ${attribute.value}`,
                  ).join(' · ')}
                </p>
              )}

              <p className="mt-2 text-[11px] text-stone-500">
                {formatVND(item.unitPrice)} × {item.quantity}
              </p>

              {!item.purchasable && (
                <p className="mt-1 text-[11px] text-red-600">
                  Sản phẩm hiện không khả dụng.
                </p>
              )}
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-[#0f1f3d]">
                {formatVND(item.subtotal)}
              </p>

              {item.unitPrice < item.originalPrice && (
                <p className="mt-1 text-[10px] text-stone-400 line-through">
                  {formatVND(item.originalPrice * item.quantity)}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}