'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ProductDetail, ProductVariant } from '@/features/products/types/product.type';
import { formatVND } from '@/lib/format';
import AddToCartButton from '../ui/AddToCartButton';

const genderLabels: Record<string, string> = {
  MALE: 'Nam',
  FEMALE: 'Nữ',
  UNISEX: 'Nam & Nữ',
};

type BuyBoxProps = {
  p: ProductDetail;
  onVariantChange?: (variant: ProductVariant | null) => void;
};

export default function BuyBox({ p, onVariantChange, }: BuyBoxProps) {
  // Lấy variant đầu tiên làm lựa chọn mặc định
  const firstVariant = p.variants[0] ?? null;

  const [selectedValues, setSelectedValues] = useState<
    Record<number, number>
  >(() =>
    Object.fromEntries(
      (firstVariant?.attributes ?? []).map((attribute) => [
        attribute.attributeId,
        attribute.attributeValueId,
      ])
    )
  );

  const [qty, setQty] = useState(1);

  // Tìm variant phù hợp với các thuộc tính đang chọn
  const selectedVariant = useMemo(() => {
    if (p.variants.length === 0) return null;

    return (
      p.variants.find((variant) =>
        variant.attributes.every(
          (attribute) =>
            selectedValues[attribute.attributeId] ===
            attribute.attributeValueId
        )
      ) ?? null
    );
  }, [p.variants, selectedValues]);

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    onVariantChange?.(selectedVariant);
  }, [selectedVariant, onVariantChange]);

  // Giá bán và giá gốc
  const originalPrice =
    selectedVariant?.originalPrice ?? p.minOriginalPrice;

  const price = selectedVariant
    ? selectedVariant.salePrice ?? selectedVariant.originalPrice
    : p.minSalePrice ?? p.minOriginalPrice;

  // Tồn kho
  const avail = selectedVariant?.availableQuantity ?? 0;

  const sold =
    !selectedVariant ||
    selectedVariant.status !== 'ACTIVE' ||
    avail <= 0;

  // Phần trăm giảm giá
  const off =
    originalPrice > 0 && price < originalPrice
      ? Math.round((1 - price / originalPrice) * 100)
      : 0;

  // Nhóm các giá trị thuộc tính của sản phẩm
  const attributes = p.variantAttributes.map((attribute) => {
    const values = new Map<number, string>();

    p.variants.forEach((variant) => {
      variant.attributes
        .filter((item) => item.attributeId === attribute.id)
        .forEach((item) => {
          values.set(item.attributeValueId, item.value);
        });
    });

    return {
      ...attribute,
      values: Array.from(values, ([id, value]) => ({
        id,
        value,
      })),
    };
  });

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 md:p-6">

      {/* Thương hiệu và bộ sưu tập */}
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
        {p.brand?.name ?? 'HORLOGE'}
        {p.collection?.name ? ` · ${p.collection.name}` : ''}
      </p>

      {/* Tên sản phẩm */}
      <div className="mt-4 rounded-xl border border-[#e8dfce] bg-[#f5f1e8] px-4 py-2">
        <h1 className="font-display text-xl font-semibold leading-tight text-[#0f1f3d] md:text-2xl">
          {p.name}
        </h1>
      </div>

      {/* SKU */}
      <p className="mt-3 text-[11px] text-stone-400">
        REF: {selectedVariant?.sku ?? 'Chưa có phiên bản'}
      </p>

      {/* Giới tính sản phẩm */}
        {p.gender && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs text-stone-500">
              Đối tượng:
            </span>

            <span className="rounded-full border border-[#e8dfce] bg-[#f5f1e8] px-3 py-1 text-xs font-medium text-[#9a7b3c]">
              {genderLabels[p.gender] ?? p.gender}
            </span>
          </div>
        )}

      {/* Mô tả ngắn */}
      {p.shortDescription && (
        <p className="mt-5 text-sm leading-relaxed text-stone-500">
          {p.shortDescription}
        </p>
      )}

     {/* Chọn phiên bản */}
    {attributes
      .filter((attribute) => attribute.values.length >= 2)
      .map((attribute) => (
        <div key={attribute.id} className="mt-4">
          <p className="mb-2 text-xs font-semibold text-stone-700">
            {attribute.name}
          </p>

          <div className="flex flex-wrap gap-2">
            {attribute.values.map((option) => {
              const active =
                selectedValues[attribute.id] === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setSelectedValues((current) => ({
                      ...current,
                      [attribute.id]: option.id,
                    }));
                    setQty(1);
                  }}
                  className={`
                    rounded border px-3 py-2 text-xs transition
                    ${
                      active
                        ? 'border-[#9a7b3c] bg-[#9a7b3c]/10 text-[#0f1f3d]'
                        : 'border-stone-300 text-stone-600 hover:border-[#9a7b3c]'
                    }
                  `}
                >
                  {option.value}
                </button>
              );
            })}
          </div>
        </div>
      ))}

     {/* Trạng thái hàng và giá sản phẩm */}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      {/* Giá sản phẩm */}
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-2xl font-semibold text-[#0f1f3d]">
          {formatVND(price)}
        </span>

        {off > 0 && (
          <s className="text-xs text-stone-400">
            {formatVND(originalPrice)}
          </s>
        )}
      </div>

      {/* Trạng thái hàng */}
      <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
        {sold ? (
          <span className="rounded bg-stone-200 px-2 py-1 text-stone-600">
            HẾT HÀNG
          </span>
        ) : avail <= 5 ? (
          <span className="rounded bg-red-50 px-2 py-1 text-red-700">
            CHỈ CÒN {avail} SẢN PHẨM
          </span>
        ) : (
          <span className="rounded bg-emerald-50 px-2 py-1 text-emerald-700">
            CÒN HÀNG
          </span>
        )}

        {off > 0 && (
          <span className="rounded bg-amber-100 px-2 py-1 text-amber-800">
            GIẢM {off}%
          </span>
        )}
      </div>

    </div>

      
{/* Số lượng và yêu thích */}
  <div className="mt-5 flex items-center justify-between">
    {/* Số lượng */}
    <div className="flex items-center gap-3 text-xs">
      <span className="font-semibold uppercase tracking-wider text-[#0f1f3d]">
        Số lượng
      </span>

      <div className="flex items-center rounded border border-stone-300 bg-white">
        <button
          type="button"
          onClick={() => setQty((current) => Math.max(1, current - 1))}
          disabled={sold || qty <= 1}
          className="px-3 py-1.5 transition hover:bg-stone-100 disabled:opacity-40"
          aria-label="Giảm số lượng"
        >
          −
        </button>

        <span className="w-8 text-center font-medium">{qty}</span>

        <button
          type="button"
          onClick={() =>
            setQty((current) => Math.min(avail, current + 1))
          }
          disabled={sold || qty >= avail}
          className="px-3 py-1.5 transition hover:bg-stone-100 disabled:opacity-40"
          aria-label="Tăng số lượng"
        >
          +
        </button>
      </div>

      {!sold && (
        <span className="text-[11px] text-stone-400">
          Tối đa {avail}
        </span>
      )}
    </div>

    {/* Nút yêu thích */}
    <button
      type="button"
      aria-label="Thêm vào danh sách yêu thích"
      title="Yêu thích"
      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e8dfce] bg-[#f5f1e8] text-[#9a7b3c] transition hover:bg-[#9a7b3c] hover:text-white"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
        />
      </svg>
    </button>
  </div>

  {/* Nút mua hàng */}
  <div className="mt-4 grid grid-cols-2 gap-3 text-xs font-semibold">
    <AddToCartButton
      id={p.id.toString()}
      max={avail}
      disabled={sold}
      className="rounded bg-[#0f1f3d] py-3.5 text-white transition hover:bg-[#1b3157] disabled:cursor-not-allowed disabled:opacity-40"
    >
      Thêm vào giỏ
    </AddToCartButton>

    <button
      type="button"
      disabled={sold}
      className="rounded bg-[#9a7b3c] py-3.5 text-white transition hover:bg-[#80652f] disabled:cursor-not-allowed disabled:opacity-40"
    >
      Mua ngay
    </button>
  </div>


      {/* Chính sách */}
      <ul className="mt-5 space-y-2 border-t border-stone-100 pt-4 text-[11px] leading-relaxed text-stone-600">
        {p.warranty && (
          <li>
            ✓ Bảo hành chính hãng {p.warranty.duration}{' '}
            {p.warranty.unit === 'YEAR'
              ? 'năm'
              : p.warranty.unit === 'MONTH'
                ? 'tháng'
                : ''}
          </li>
        )}

        <li>
          ✓ Giao hàng bảo hiểm toàn phần, kiểm tra trước khi nhận
        </li>

        <li>
          ✓ Hộp gỗ, sổ bảo hành và giấy chứng nhận xuất xứ
        </li>
      </ul>

    </div>
  );
}