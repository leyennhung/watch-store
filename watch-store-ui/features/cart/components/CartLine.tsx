'use client';

import Link from 'next/link';
import { formatVND } from '@/lib/format';
import type { CartItem, CartUnavailableReason } from '@/features/cart/types/cart.type';

interface CartLineProps {
  item: CartItem;
  selected: boolean;
  disabled?: boolean;
  onSelect: (itemId: number, checked: boolean) => void;
  onUpdateQuantity: (itemId: number, quantity: number) => void;
  onRemove: (itemId: number) => void;
}

const UNAVAILABLE_MESSAGES: Record<CartUnavailableReason, string> = {
  PRODUCT_UNAVAILABLE: 'Sản phẩm hiện không còn khả dụng.',
  VARIANT_UNAVAILABLE: 'Phiên bản này hiện không còn khả dụng.',
  OUT_OF_STOCK: 'Sản phẩm tạm hết hàng.',
  INSUFFICIENT_STOCK: 'Số lượng trong giỏ vượt quá tồn kho.',
};

export default function CartLine({
  item, selected, disabled = false,
  onSelect, onUpdateQuantity, onRemove,
}: CartLineProps) {
  const {
    id, productName, productSlug, sku, imageUrl,
    attributes, originalPrice, unitPrice, quantity,
    availableQuantity, subtotal, purchasable, unavailableReason,
  } = item;

  const hasDiscount = unitPrice < originalPrice;
  const canSelect = !disabled && purchasable;
  const canDecrease = !disabled && quantity > 1;
  const canIncrease = !disabled && purchasable && quantity < availableQuantity;

  const productUrl = `/products/${encodeURIComponent(productSlug)}`;

  const stockMessage = !purchasable
    ? UNAVAILABLE_MESSAGES[unavailableReason as CartUnavailableReason] ?? 'Sản phẩm hiện không khả dụng.'
    : availableQuantity <= 5
      ? `Chỉ còn ${availableQuantity} sản phẩm`
      : 'Sản phẩm còn hàng';

  return (
    <article className={`rounded-xl border bg-white p-4 transition-colors ${
      !purchasable ? 'border-red-200' : selected ? 'border-[#9a7b3c]' : 'border-stone-200'
    }`}>
      <div className="flex items-start gap-3">

        {/* Checkbox chọn sản phẩm */}
        <div className="shrink-0 pt-1">
          <input
            type="checkbox"
            checked={selected}
            disabled={!canSelect}
            onChange={event => onSelect(id, event.target.checked)}
            aria-label={`Chọn sản phẩm ${productName}, SKU ${sku}`}
            className="h-4 w-4 cursor-pointer accent-[#9a7b3c] disabled:cursor-not-allowed disabled:opacity-30"
          />
        </div>

        {/* Hình ảnh sản phẩm */}
        <Link href={productUrl} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-stone-100 sm:h-36 sm:w-36">
          {imageUrl ? (
            <img src={imageUrl} alt={productName} loading="lazy" className="h-full w-full object-contain" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-stone-400">
              Chưa có ảnh
            </div>
          )}
        </Link>

        {/* Thông tin sản phẩm */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">{sku}</p>

              <Link href={productUrl} className="font-display text-xl leading-snug text-[#0f1f3d] hover:text-[#9a7b3c]">
                {productName}
              </Link>
            </div>

            {/* Thành tiền */}
            <div className="text-right">
              <p className="text-lg font-semibold tabular-nums text-[#0f1f3d]">{formatVND(subtotal)}</p>

              {hasDiscount && (
                <p className="text-[11px] text-stone-400 line-through">{formatVND(originalPrice * quantity)}</p>
              )}

              {quantity > 1 && (
                <p className="text-[10px] text-stone-500">{formatVND(unitPrice)} / chiếc</p>
              )}
            </div>
          </div>

          {/* Thuộc tính variant */}
          {attributes.length > 0 && (
            <ul className="mt-3 space-y-1.5 rounded bg-[#f6f2e9] p-3 text-[11px] text-stone-600">
              {attributes.map(attribute => (
                <li key={attribute.attributeId} className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{attribute.attributeName}:</span>

                  {attribute.colorCode && (
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-stone-300"
                      style={{ backgroundColor: attribute.colorCode }}
                      aria-hidden="true"
                    />
                  )}

                  <span>{attribute.value}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Trạng thái tồn kho */}
          <p className={`mt-2 text-[11px] ${purchasable ? 'text-emerald-700' : 'text-red-600'}`}>
            ● {stockMessage}
          </p>

          {unavailableReason === 'INSUFFICIENT_STOCK' && (
            <p className="mt-1 text-[11px] text-stone-500">
              Hiện chỉ còn {availableQuantity} chiếc. Vui lòng giảm số lượng.
            </p>
          )}
        </div>
      </div>

      {/* Thao tác giỏ hàng */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">

          {/* Tăng giảm số lượng */}
          <div className="flex items-center rounded border border-stone-300">
            <button
              type="button"
              onClick={() => onUpdateQuantity(id, quantity - 1)}
              disabled={!canDecrease}
              aria-label="Giảm số lượng"
              className="px-3 py-1.5 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              −
            </button>

            <span className="w-8 text-center tabular-nums" aria-live="polite">{quantity}</span>

            <button
              type="button"
              onClick={() => onUpdateQuantity(id, quantity + 1)}
              disabled={!canIncrease}
              aria-label="Tăng số lượng"
              className="px-3 py-1.5 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              +
            </button>
          </div>

          {availableQuantity > 0 && (
            <span className="text-[11px] text-stone-400">Tối đa {availableQuantity} chiếc</span>
          )}
        </div>

        {/* Xóa sản phẩm */}
        <button
          type="button"
          onClick={() => onRemove(id)}
          disabled={disabled}
          className="text-stone-500 transition-colors hover:text-red-600 disabled:opacity-40"
        >
          ✕ Xóa
        </button>
      </div>
    </article>
  );
}