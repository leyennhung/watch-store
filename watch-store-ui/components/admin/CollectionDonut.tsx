import { COLLECTION_SHARE, MONTHLY, tyVND } from '@/lib/admin-data';
import { formatVND } from '@/lib/format';

export default function CollectionDonut() {
    const total = MONTHLY[MONTHLY.length - 1].v * 1e9;
    const R = 70, C = 2 * Math.PI * R;
    let offset = 0;

    return (
        <section className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Cơ cấu bán hàng online</p>
            <h2 className="mt-1 font-display text-2xl text-[#0f1f3d]">Doanh Thu Theo Dòng Đồng Hồ</h2>

            <div className="relative mx-auto mt-4 h-44 w-44">
                <svg viewBox="0 0 180 180" className="-rotate-90" role="img" aria-label="Biểu đồ tròn doanh thu theo dòng đồng hồ">
                    <circle cx="90" cy="90" r={R} fill="none" stroke="#f1ede2" strokeWidth="26" />
                    {COLLECTION_SHARE.map((s) => {
                        const len = (s.pct / 100) * C;
                        const el = (
                            <circle key={s.name} cx="90" cy="90" r={R} fill="none" stroke={s.color} strokeWidth="26"
                                strokeDasharray={`${len - 1.5} ${C - len + 1.5}`} strokeDashoffset={-offset}><title>{s.name}: {s.pct}%</title></circle>
                        );
                        offset += len;
                        return el;
                    })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[9px] uppercase tracking-wider text-stone-400">Tổng bán</span>
                    <b className="font-display text-xl text-[#0f1f3d]">{tyVND(total)}</b>
                    <span className="text-[9px] text-stone-400">VND</span>
                </div>
            </div>

            <ul className="mt-5 space-y-2.5">
                {COLLECTION_SHARE.map((s) => (
                    <li key={s.name} className="flex items-start gap-2.5 text-xs">
                        <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
                        <span className="flex-1"><b className="block text-[#0f1f3d]">{s.name}</b><span className="text-[11px] text-stone-500">{formatVND(Math.round((total * s.pct) / 100))}</span></span>
                        <b className="text-[#0f1f3d]">{s.pct}%</b>
                    </li>
                ))}
            </ul>
        </section>
    );
}