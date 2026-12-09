import Link from 'next/link';
import { SUPPORT } from '@/lib/admin-data';

export default function SupportPanel() {
    const S = SUPPORT;
    return (
        <section className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Chăm sóc khách hàng online</p>
                    <h2 className="mt-1 font-display text-2xl text-[#0f1f3d]">Đội Ngũ Tư Vấn Trực Tuyến &amp; Chatbot</h2>
                </div>
                <span className="rounded bg-[#f6f2e9] px-2 py-1 text-[10px] font-semibold text-stone-600">Hài lòng {S.satisfaction.toLocaleString('vi-VN')}%</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-[#f6f2e9] p-3"><p className="text-[10px] uppercase tracking-wider text-stone-500">Cuộc chat trong ngày</p><b className="text-xl text-[#0f1f3d]">{S.chatsToday}</b> <span className="text-stone-500">lượt</span></div>
                <div className="rounded-lg bg-[#f6f2e9] p-3"><p className="text-[10px] uppercase tracking-wider text-stone-500">Phản hồi trung bình</p><b className="text-xl text-[#0f1f3d]">{S.avgResponseMin.toLocaleString('vi-VN')}</b> <span className="text-stone-500">phút</span></div>
            </div>

            <ul className="mt-3 space-y-3">
                <li className="flex items-center gap-3 rounded-lg bg-[#f6f2e9] p-3 text-xs">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0f1f3d] font-display text-sm text-white">{S.agent.ini}</span>
                    <span className="min-w-0 flex-1"><b className="block text-[#0f1f3d]">{S.agent.name}</b><span className="text-[11px] text-stone-500">{S.agent.role}</span></span>
                    <span className="text-right text-[11px]"><b className="block text-[#0f1f3d]">{S.agent.chats} cuộc chat hôm nay</b><span className="text-stone-500">★ {S.agent.rating.toLocaleString('vi-VN')}</span></span>
                </li>
                <li className="flex items-center gap-3 rounded-lg bg-[#0f1f3d] p-3 text-xs text-white">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-lg">✦</span>
                    <span className="min-w-0 flex-1"><b className="block font-display text-base">Chatbot Tự Động 24/7</b><span className="text-[11px] text-white/60">{S.bot.note}</span></span>
                    <span className="text-right text-[11px]"><b className="block text-[#e6c980]">{S.bot.handled} yêu cầu đã xử lý tự động</b></span>
                </li>
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-stone-500">
                <span>Kênh kết nối tư vấn: {S.channels}</span>
                <Link href="/admin/consultants" className="rounded bg-[#f6f2e9] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-stone-700">Xem lịch trực</Link>
            </div>
        </section>
    );
}