'use client';
import { useState } from 'react';
import type { Product } from '@/types/watch';
import { availableQty, discountPercent, formatVND } from '@/lib/format';
import { genderLabel, unitLabel } from '@/lib/products';
import AddToCartButton from '@/components/ui/AddToCartButton';

export default function BuyBox({ p }: { p: Product }) {
  const avail = availableQty(p);
  const sold = p.status === 'OUT_OF_STOCK' || avail <= 0;
  const off = discountPercent(p);
  const price = Number(p.sale_price ?? p.original_price);
  const [qty, setQty] = useState(1);
  const s = p.specification;

  const specs: [string, string | undefined][] = [
    ['Giới tính', genderLabel[p.gender]],
    ['Chất liệu vỏ', s?.case_material],
    ['Đường kính', s?.case_diameter_mm ? `${Number(s.case_diameter_mm)} mm` : undefined],
    ['Độ dày', s?.case_thickness_mm ? `${Number(s.case_thickness_mm)} mm` : undefined],
    ['Mặt số', s?.dial_color],
    ['Dây đeo', [s?.strap_material, s?.strap_color].filter(Boolean).join(' · ')],
    ['Kính', s?.crystal],
    ['Chống nước', s?.water_resistance ? `${Number(s.water_resistance)} ${unitLabel[s.water_resistance_unit ?? 'METER']}` : undefined],
    ['Khóa', s?.clasp_type],
  ];

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
        {p.brand?.name} · {p.collection?.name}
      </p>
      <h1 className="mt-2 font-display text-3xl leading-tight text-[#0f1f3d]">{p.name}</h1>
      <p className="mt-1 text-[11px] text-stone-500">REF: {p.sku}</p>

      <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-semibold">
        {sold ? (
          <span className="rounded bg-stone-200 px-2 py-1 text-stone-600">HẾT HÀNG</span>
        ) : avail <= 5 ? (
          <span className="rounded bg-red-50 px-2 py-1 text-red-700">CHỈ CÒN {avail} SẢN PHẨM</span>
        ) : (
          <span className="rounded bg-emerald-50 px-2 py-1 text-emerald-700">CÒN HÀNG</span>
        )}
        {off > 0 && <span className="rounded bg-amber-100 px-2 py-1 text-amber-800">GIẢM {off}%</span>}
      </div>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-3xl font-semibold text-[#0f1f3d]">{formatVND(price)}</span>
        {p.sale_price && <s className="text-sm text-stone-400">{formatVND(p.original_price)}</s>}
      </div>
      <p className="mt-1 text-xs text-stone-500">Trả góp 0% từ {formatVND(price / 12)}/tháng (12 tháng)</p>

      <div className="mt-5 flex items-center gap-3 text-xs">
        <span className="font-semibold uppercase tracking-wider">Số lượng</span>
        <div className="flex items-center rounded border border-stone-300">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-1.5" aria-label="Giảm">−</button>
          <span className="w-8 text-center">{qty}</span>
          <button onClick={() => setQty((q) => Math.min(Math.max(avail, 1), q + 1))} className="px-3 py-1.5" aria-label="Tăng">+</button>
        </div>
        {!sold && <span className="text-stone-400">Tối đa {avail}</span>}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-xs font-medium">
        {/* <button disabled={sold} className="rounded bg-[#0f1f3d] py-3 text-white disabled:opacity-40">
          {sold ? 'Liên hệ tư vấn' : `Thêm vào giỏ · ${formatVND(price * qty)}`}
        </button> */}
        <AddToCartButton id={p.id} max={avail} className="rounded bg-[#0f1f3d] py-3 text-white disabled:opacity-40">
                      Thêm vào giỏ
                    </AddToCartButton>
                    
        {/* <button className="rounded bg-[#9a7b3c] py-3 text-white">Đặt lịch xem trực tiếp</button> */}
        <button className="rounded bg-[#9a7b3c] py-3 text-white">Yêu thích</button>
      </div>

      <ul className="mt-5 space-y-1.5 border-t border-stone-100 pt-4 text-[11px] text-stone-600">
        <li>✓ Bảo hành chính hãng {p.warranty?.duration} {p.warranty?.unit === 'YEAR' ? 'năm' : 'tháng'}</li>
        <li>✓ Giao hàng bảo hiểm toàn phần, kiểm tra trước khi nhận</li>
        <li>✓ Hộp gỗ, sổ bảo hành và giấy chứng nhận xuất xứ</li>
      </ul>

      <dl className="mt-5 divide-y divide-stone-100 border-t border-stone-100 text-xs">
        {specs.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="flex justify-between py-2">
            <dt className="text-stone-500">{k}</dt><dd className="font-medium text-stone-800">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}