import Link from 'next/link';
import type { ReactNode } from 'react';
import { formatVND, mainImage } from '@/lib/format';
import { formatUSD } from '@/lib/money';
import type { Item } from '@/lib/catalog';
import type { Totals } from '@/lib/pricing';

type Line = { id: string; qty: number; item: Item };
type Props = { lines: Line[]; totals: Totals; shippingLabel: string; busy: boolean; blocked: boolean; agree: boolean; agreeError?: string; onAgree: (v: boolean) => void; notice: string };

const Row = ({ k, v, cls = '' }: { k: string; v: ReactNode; cls?: string }) => (
    <div className={`flex justify-between gap-4 py-1.5 text-xs ${cls}`}><span className="text-stone-600">{k}</span><span className="font-medium">{v}</span></div>
);

export default function OrderPanel({ lines, totals: t, shippingLabel, busy, blocked, agree, agreeError, onAgree, notice }: Props) {
    return (
        <aside className="rounded-xl border border-stone-200 bg-white p-5 lg:sticky lg:top-24 lg:self-start">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Đơn hàng của bạn</p>
            <div className="mt-1 flex items-baseline justify-between">
                <h2 className="font-display text-xl text-[#0f1f3d]">Danh sách sản phẩm ({String(lines.length).padStart(2, '0')})</h2>
                <Link href="/cart" className="text-[11px] text-[#9a7b3c] hover:underline">Sửa giỏ hàng</Link>
            </div>

            <ul className="mt-4 space-y-3">
                {lines.map(({ id, qty, item }) => (
                    <li key={id} className="flex gap-3 rounded-lg bg-[#f6f2e9] p-2">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-stone-200">
                            {item.kind === 'watch' && mainImage(item.p) && <img src={mainImage(item.p)} alt="" className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1 text-xs">
                            <p className="font-display text-sm leading-snug text-[#0f1f3d]">{item.kind === 'watch' ? item.p.name : item.a.name}</p>
                            <p className="text-[10px] text-stone-500">{item.kind === 'watch' ? `Ref: ${item.p.sku}` : item.a.tag} · SL: {qty}</p>
                            <p className="mt-0.5 font-semibold text-[#0f1f3d]">{formatVND(item.price * qty)}</p>
                        </div>
                    </li>
                ))}
            </ul>

            <div className="mt-4 divide-y divide-stone-100">
                <Row k="Tổng tạm tính" v={formatVND(t.subtotal)} />
                <Row k="Đặc quyền Hội viên" v={`− ${formatVND(t.member)}`} cls="text-[#9a7b3c]" />
                {t.coupon > 0 && <Row k="Mã ưu đãi" v={`− ${formatVND(t.coupon)}`} cls="text-[#9a7b3c]" />}
                <Row k="Phí vận chuyển" v={shippingLabel} />
                {t.services > 0 && <Row k="Dịch vụ đóng gói" v={formatVND(t.services)} />}
            </div>

            <div className="mt-3 flex items-end justify-between rounded-lg bg-[#f6f2e9] p-4">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Tổng thanh toán</span>
                <span className="text-right"><b className="block text-xl text-[#0f1f3d]">{formatVND(t.total)}</b><span className="text-[10px] text-stone-500">≈ {formatUSD(t.total)}</span></span>
            </div>

            <div className="mt-4 rounded border border-stone-200 p-3 text-[11px] text-stone-600">
                <p className="font-semibold uppercase tracking-wider text-[#9a7b3c]">Chuyên viên Concierge riêng bạn</p>
                <p className="mt-1">Cần hỗ trợ? <a href="tel:+41228199000" className="font-semibold text-[#0f1f3d]">+41 22 819 9000</a> (24/7)</p>
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2 text-[11px] leading-relaxed text-stone-600">
                <input type="checkbox" checked={agree} onChange={(e) => onAgree(e.target.checked)} className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#0f1f3d]" />
                <span>Tôi đã đọc và đồng ý với <Link href="/terms" className="underline">Chính sách Bán hàng &amp; Bảo hành</Link> của HORLOGE Genève.</span>
            </label>
            {agreeError && <p role="alert" className="mt-1 text-[11px] text-red-600">{agreeError}</p>}
            {notice && <p role="alert" className="mt-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700">{notice}</p>}

            <button type="submit" disabled={busy || blocked}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded bg-[#0f1f3d] py-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#16305c] disabled:opacity-50">
                {busy ? 'Đang xử lý…' : <>Hoàn tất đặt hàng ({formatVND(t.total)}) →</>}
            </button>
            {blocked && <p className="mt-2 text-center text-[11px] text-red-600">Giỏ hàng có sản phẩm hết hàng. Vui lòng quay lại giỏ để xóa.</p>}

            <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px] text-stone-500">
                <li>🔒<br />Mã hóa</li><li>🛡<br />Bảo hiểm</li><li>↺<br />Chính hãng</li>
            </ul>
        </aside>
    );
}