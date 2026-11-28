'use client';
import { useState } from 'react';

const options = [
  { id: 'private', t: 'Tư vấn riêng tại salon', d: 'Gặp nghệ nhân 1-1 tại salon gần bạn nhất.' },
  { id: 'online', t: 'Hẹn qua video call', d: 'Xem trực tiếp mẫu và cấu hình cùng chuyên viên.' },
  { id: 'atelier', t: 'Tham quan Atelier Genève', d: 'Trải nghiệm xưởng chế tác theo lịch hẹn.' },
];

export default function Booking() {
  const [sel, setSel] = useState('private');
  return (
    <section className="mx-4 my-10 rounded-2xl bg-[#0f1f3d] px-8 py-14 text-white md:mx-auto md:max-w-6xl">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c9a862]">Lịch hẹn thượng khách</p>
          <h2 className="mt-3 font-display text-3xl leading-tight">Đặt Lịch Chế Tác Riêng Cùng Nghệ Nhân Genève.</h2>
          <p className="mt-3 max-w-md text-sm text-white/70">
            Tư vấn 1-1 tại salon hoặc trực tuyến, đồng hành từ ý tưởng đến khi bàn giao.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
            <button className="rounded bg-[#9a7b3c] px-5 py-3 font-medium">Đặt lịch hẹn riêng</button>
            <a href="#" className="text-white/70 underline-offset-4 hover:underline">Phím Zalo / Gọi ngay</a>
          </div>
        </div>
        <div className="space-y-3">
          {options.map((o) => (
            <button key={o.id} onClick={() => setSel(o.id)}
              className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left text-xs transition ${sel === o.id ? 'border-[#9a7b3c] bg-white/10' : 'border-white/15 hover:bg-white/5'}`}>
              <span className={`mt-0.5 h-3 w-3 shrink-0 rounded-full border ${sel === o.id ? 'border-[#9a7b3c] bg-[#9a7b3c]' : 'border-white/40'}`} />
              <span><span className="block font-semibold">{o.t}</span><span className="text-white/60">{o.d}</span></span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}