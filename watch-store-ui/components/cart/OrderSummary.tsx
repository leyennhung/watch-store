'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatVND } from '@/lib/format';
import { COUPONS, MEMBER_RATE, formatUSD } from '@/lib/money';
import { computeTotals } from '@/lib/pricing';
import { useStore } from '../StoreProvider';

export default function OrderSummary({ subtotal, blocked, itemCount }: { subtotal: number; blocked: boolean; itemCount: number }) {
    const { services, coupon, setCoupon } = useStore();
    const [code, setCode] = useState(coupon);
    const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
    useEffect(() => setCode(coupon), [coupon]);

    const t = computeTotals({ subtotal, serviceIds: services, couponCode: coupon });

    function apply() {
        const c = code.trim().toUpperCase();
        if (COUPONS[c]) { setCoupon(c); setMsg({ ok: true, t: `Đã áp dụng ưu đãi ${Math.round(COUPONS[c] * 100)}%.` }); }
        else { setCoupon(''); setMsg({ ok: false, t: 'Mã không hợp lệ hoặc đã hết hạn.' }); }
    }

    const Row = ({ k, v, cls = '' }: { k: string; v: string; cls?: string }) => (
        <div className={`flex justify-between gap-4 py-1.5 text-xs ${cls}`}><span className="text-stone-600">{k}</span><span className="font-medium">{v}</span></div>
    );

    return (
        <aside className="rounded-xl border border-stone-200 bg-white p-5 lg:sticky lg:top-24 lg:self-start">
            <h2 className="font-display text-xl text-[#0f1f3d]">Tóm Tắt Đơn Hàng</h2>
            <div className="mt-3 divide-y divide-stone-100">
                <Row k={`Tổng tạm tính (${itemCount} sản phẩm)`} v={formatVND(t.subtotal)} />
                <Row k={`Giảm giá (−${Math.round(MEMBER_RATE * 100)}%)`} v={`− ${formatVND(t.member)}`} cls="text-[#9a7b3c]" />
                {t.coupon > 0 && <Row k="Mã ưu đãi" v={`− ${formatVND(t.coupon)}`} cls="text-[#9a7b3c]" />}
                <Row k="Vận chuyển bảo hiểm toàn phần" v="MIỄN PHÍ" />
                <Row k="Khắc chữ & dịch vụ đóng gói" v={t.services ? formatVND(t.services) : 'MIỄN PHÍ'} />
            </div>

            <div className="mt-3 rounded-lg bg-[#f6f2e9] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Tổng thanh toán dự kiến</p>
                <p className="mt-1 text-2xl font-semibold text-[#0f1f3d]">{formatVND(t.total)}</p>
                <p className="text-[11px] text-stone-500">≈ {formatUSD(t.total)}</p>
            </div>

            <p className="mt-3 rounded border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
                Đơn giá trị cao sẽ được Concierge xác nhận trực tiếp với bạn trước khi thanh toán. Giá cuối cùng được xác thực tại bước thanh toán.
            </p>

            <label htmlFor="coupon" className="mt-4 block text-[10px] font-semibold uppercase tracking-wider text-stone-500">Mã giảm giá / thẻ ưu đãi VIP</label>
            <div className="mt-1 flex gap-2">
                <input id="coupon" value={code} onChange={(e) => setCode(e.target.value)} placeholder="HORLOGE5"
                    className="min-w-0 flex-1 rounded border border-stone-300 px-3 py-2 text-xs uppercase outline-none focus:border-[#9a7b3c]" />
                <button onClick={apply} className="rounded bg-[#9a7b3c] px-4 text-xs font-medium text-white">Áp dụng</button>
            </div>
            {msg && <p role="status" className={`mt-1 text-[11px] ${msg.ok ? 'text-emerald-700' : 'text-red-600'}`}>{msg.t}</p>}

            <Link href="/checkout" aria-disabled={blocked}
                className={`mt-5 block rounded bg-[#0f1f3d] py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.15em] text-white ${blocked ? 'pointer-events-none opacity-40' : 'hover:bg-[#16305c]'}`}>
                Tiến hành thanh toán an toàn
            </Link>
            {blocked && <p className="mt-2 text-center text-[11px] text-red-600">Vui lòng xóa sản phẩm hết hàng để tiếp tục.</p>}
            <Link href="/#salon" className="mt-3 block text-center text-[11px] text-stone-500 hover:text-[#9a7b3c]">hoặc đặt lịch xem trực tiếp tại salon</Link>

            <ul className="mt-5 space-y-1.5 border-t border-stone-100 pt-4 text-[11px] text-stone-500">
                <li>🔒 Thanh toán được mã hóa</li>
                <li>🛡 Giao hàng bảo hiểm toàn phần</li>
                <li>↺ Bảo hành chính hãng đi kèm</li>
            </ul>
        </aside>
    );
}