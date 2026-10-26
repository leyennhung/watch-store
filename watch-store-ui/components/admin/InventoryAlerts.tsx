'use client';
import Link from 'next/link';
import { useState } from 'react';
import { formatVND, mainImage } from '@/lib/format';
import { LOW_STOCK, lowStock } from '@/lib/admin-data';

export default function InventoryAlerts() {
    const items = lowStock();
    const [notice, setNotice] = useState('');
    return (
        <section className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Kho hàng trực tuyến</p>
                    <h2 className="mt-1 font-display text-2xl text-[#0f1f3d]">Sản Phẩm Sắp Hết Hàng Trên Web</h2>
                </div>
                <span className="rounded bg-red-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-red-700">Cần nhập kho</span>
            </div>
            <p className="mt-1 text-[11px] text-stone-400">Sản phẩm có số lượng khả dụng ≤ {LOW_STOCK}.</p>

            <ul className="mt-4 space-y-3">
                {items.length === 0 && <li className="rounded bg-[#f6f2e9] p-4 text-center text-xs text-stone-500">Tồn kho đang ổn định.</li>}
                {items.map(({ p, avail }) => (
                    <li key={p.id} className="flex gap-3 rounded-lg bg-[#f6f2e9] p-3">
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded bg-stone-200">{mainImage(p) && <img src={mainImage(p)} alt="" className="h-full w-full object-cover" />}</div>
                        <div className="min-w-0 flex-1 text-xs">
                            <div className="flex items-start justify-between gap-2">
                                <b className="font-display text-base text-[#0f1f3d]">{p.name}</b>
                                <span className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold ${avail <= 0 ? 'bg-stone-300 text-stone-700' : 'bg-red-50 text-red-700'}`}>{avail <= 0 ? 'Hết hàng' : `Còn ${avail} chiếc`}</span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-[11px] text-stone-500">{p.description}</p>
                            <p className="mt-1 font-semibold text-[#0f1f3d]">{formatVND(p.sale_price ?? p.original_price)}</p>
                            <div className="mt-2 flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-wider">
                                <Link href={`/products/${p.slug}`} className="rounded border border-stone-300 bg-white px-2.5 py-1.5">Xem trên web</Link>
                                <button onClick={() => setNotice(`Đã tạo yêu cầu nhập thêm "${p.name}" (mẫu — chưa lưu DB).`)} className="rounded bg-[#0f1f3d] px-2.5 py-1.5 text-white">Nhập thêm hàng</button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
            {notice && <p role="status" className="mt-3 rounded bg-[#f6f2e9] px-3 py-2 text-[11px] text-stone-600">{notice}</p>}
        </section>
    );
}