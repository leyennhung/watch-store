import type { ReactNode } from 'react';
import { formatVND } from '@/lib/format';
import type { Kpis } from '@/lib/admin-data';

function Spark({ data }: { data: number[] }) {
    const max = Math.max(...data), min = Math.min(...data);
    const pts = data.map((v, i) => `${(i / (data.length - 1)) * 80},${22 - ((v - min) / (max - min || 1)) * 18}`).join(' ');
    return (<svg viewBox="0 0 80 24" className="h-6 w-20" aria-hidden><polyline points={pts} fill="none" stroke="#9a7b3c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>);
}

const Card = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-500">{label}</p>
        {children}
    </div>
);
const Delta = ({ v, unit = '%' }: { v: number; unit?: string }) => (
    <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${v >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
        {v >= 0 ? '▲ +' : '▼ '}{v.toLocaleString('vi-VN')}{unit}
    </span>
);
const Pill = ({ n, label, cls }: { n: number; label: string; cls: string }) => (
    <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${cls}`}>{n} {label}</span>
);

export default function KpiCards({ k }: { k: Kpis }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card label="Tổng doanh thu online">
                <p className="mt-2 text-2xl font-semibold text-[#0f1f3d]">{formatVND(k.revenue)}</p>
                <div className="mt-2 flex items-center justify-between"><Delta v={k.revenueDelta} /><Spark data={k.spark} /></div>
                <p className="mt-1 text-[10px] text-stone-400">so với kỳ trước</p>
            </Card>

            <Card label="Tổng số đơn hàng">
                <p className="mt-2 text-2xl font-semibold text-[#0f1f3d]">{k.orders} <span className="text-sm font-normal text-stone-500">đơn hàng</span></p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    <Pill n={k.done} label="hoàn tất" cls="bg-emerald-50 text-emerald-700" />
                    <Pill n={k.open} label="đang xử lý" cls="bg-amber-50 text-amber-700" />
                    <Pill n={k.cancelled} label="hủy" cls="bg-stone-100 text-stone-600" />
                </div>
            </Card>

            <Card label="Giá trị trung bình / đơn">
                <p className="mt-2 text-2xl font-semibold text-[#0f1f3d]">{formatVND(k.aov)}</p>
                <div className="mt-2"><Delta v={k.aovDelta} /></div>
                <p className="mt-1 text-[10px] text-stone-400">Doanh thu ÷ số đơn</p>
            </Card>

            <Card label="Tỷ lệ chuyển đổi (CR)">
                <p className="mt-2 text-2xl font-semibold text-[#0f1f3d]">{k.conversion.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</p>
                <div className="mt-2"><Delta v={k.conversionDelta} unit=" điểm" /></div>
                <p className="mt-1 text-[10px] text-stone-400">{k.orders}/{k.visits.toLocaleString('vi-VN')} lượt truy cập</p>
            </Card>
        </div>
    );
}