import { MONTHLY } from '@/lib/admin-data';

const W = 640, H = 300, L = 34, T = 28, B = 28, MAX = 20;
const slot = (W - L) / MONTHLY.length;
const bw = 38;
const y = (v: number) => H - B - (v / MAX) * (H - T - B);

// Hàm format số thuần JS: Không phụ thuộc vào ICU locale của Node.js hay Browser
const formatNum = (v: number) => v.toString().replace('.', ',');

export default function RevenueChart() {
    const last = MONTHLY[MONTHLY.length - 1];
    const prev = MONTHLY[MONTHLY.length - 2];
    const growth = formatNum(Number(((last.v / prev.v - 1) * 100).toFixed(1)));

    return (
        <section className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Thống kê doanh thu trực tuyến</p>
            <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
                <h2 className="font-display text-2xl text-[#0f1f3d]">Doanh Thu Bán Hàng Trực Tuyến Trong Năm</h2>
                <ul className="flex gap-4 text-[11px] text-stone-600">
                    <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#0f1f3d]" />Các tháng trước</li>
                    <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#9a7b3c]" />Tháng hiện tại</li>
                </ul>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="Biểu đồ cột doanh thu online theo tháng, đơn vị triệu đồng">
                {[0, 5, 10, 15, 20, 25, 30].map((t) => (
                    <g key={t}>
                        <line x1={L} x2={W} y1={y(t)} y2={y(t)} stroke="#e7e2d6" strokeDasharray={t ? '3 4' : undefined} />
                        <text x={L - 6} y={y(t) + 3} textAnchor="end" fontSize="9" fill="#a8a29e">{t}</text>
                    </g>
                ))}
                {MONTHLY.map((d, i) => {
                    const x = L + i * slot + (slot - bw) / 2;
                    const isLast = i === MONTHLY.length - 1;
                    return (
                        <g key={d.m}>
                            <rect x={x} y={y(d.v)} width={bw} height={y(0) - y(d.v)} fill={isLast ? '#9a7b3c' : '#0f1f3d'} rx="1.5">
                                <title>{d.m}: {formatNum(d.v)} tỷ</title>
                            </rect>
                            <text x={x + bw / 2} y={H - 10} textAnchor="middle" fontSize="10" fill={isLast ? '#0f1f3d' : '#78716c'} fontWeight={isLast ? 700 : 400}>{d.m}</text>
                            {isLast && (
                                <g>
                                    <rect x={x - 12} y={y(d.v) - 22} width={bw + 24} height="16" rx="3" fill="#9a7b3c" />
                                    <text x={x + bw / 2} y={y(d.v) - 11} textAnchor="middle" fontSize="9" fill="#fff">{formatNum(d.v)} triệu</text>
                                </g>
                            )}
                        </g>
                    );
                })}
                <text x={L - 6} y={12} textAnchor="end" fontSize="9" fill="#a8a29e">triệu ₫</text>
            </svg>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#f6f2e9] p-3 text-[11px] leading-relaxed text-stone-600">
                <span>Doanh thu bán hàng trực tuyến tăng trưởng mạnh nhờ các chiến dịch quảng bá và chương trình ưu đãi thành viên.</span>
                <b className="whitespace-nowrap rounded bg-white px-2 py-1 text-emerald-700">▲ +{growth}% so với tháng trước</b>
            </div>
        </section>
    );
}