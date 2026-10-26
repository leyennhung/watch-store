'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BANK } from '@/lib/checkout';
import { formatVND } from '@/lib/format';
import CheckoutSteps from './CheckoutSteps';

type Last = { code: string; total: number; payment: string; name: string; email: string };

export default function SuccessView({ code }: { code: string }) {
    const [o, setO] = useState<Last | null>(null);
    useEffect(() => {
        try {
            const raw = sessionStorage.getItem('horloge:lastOrder');
            const parsed = raw ? (JSON.parse(raw) as Last) : null;
            if (parsed?.code === code) setO(parsed);
        } catch { /* bỏ qua */ }
    }, [code]);

    return (
        <div className="mx-auto max-w-3xl px-6 py-16">
            <div className="mb-8 flex justify-center"><CheckoutSteps current={3} /></div>
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center md:p-12">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-700">✓</span>
                <h1 className="mt-5 font-display text-3xl text-[#0f1f3d]">Cảm ơn{o ? `, ${o.name}` : ''}. Đơn hàng đã được ghi nhận</h1>
                <p className="mt-3 text-sm text-stone-600">Mã đơn hàng của bạn</p>
                <p className="font-display text-2xl tracking-wider text-[#9a7b3c]">{code}</p>
                {o && <p className="mt-1 text-sm text-stone-600">Tổng thanh toán: <b className="text-[#0f1f3d]">{formatVND(o.total)}</b></p>}

                {o?.payment === 'bank' && (
                    <div className="mx-auto mt-6 max-w-md rounded-lg bg-[#f6f2e9] p-4 text-left text-xs">
                        <p className="mb-2 font-semibold uppercase tracking-wider text-[#9a7b3c]">Thông tin chuyển khoản</p>
                        {[['Ngân hàng', BANK.bank], ['Chủ tài khoản', BANK.holder], ['Số tài khoản', BANK.number], ['Số tiền', formatVND(o.total)], ['Nội dung', code]].map(([k, val]) => (
                            <div key={k} className="flex justify-between gap-4 border-b border-stone-200/70 py-1.5 last:border-0"><span className="text-stone-500">{k}</span><b className="text-[#0f1f3d]">{val}</b></div>
                        ))}
                    </div>
                )}
                <p className="mx-auto mt-6 max-w-md text-xs leading-relaxed text-stone-500">
                    Chuyên viên Concierge sẽ liên hệ xác nhận đơn hàng trong thời gian sớm nhất{o?.email ? `, và gửi thông tin chi tiết tới ${o.email}` : ''}.
                </p>
                <div className="mt-8 flex justify-center gap-3 text-xs font-medium">
                    <Link href="/" className="rounded bg-[#0f1f3d] px-5 py-3 text-white">Về trang chủ</Link>
                    <Link href="/search" className="rounded border border-stone-300 px-5 py-3">Tiếp tục khám phá</Link>
                </div>
            </div>
        </div>
    );
}