import { formatVND } from '@/lib/format';
import Link from 'next/link';
// Tỷ lệ thanh toán 3 bước — chỉnh theo chính sách thật của cửa hàng.
const STEPS = [
  { pct: 30, t: 'Đặt cọc & xác nhận', d: 'Giữ chỗ và xác nhận cấu hình với chuyên viên.' },
  { pct: 40, t: 'Hoàn thiện & kiểm chuẩn', d: 'Kiểm định độ chính xác và hoàn thiện thủ công trước bàn giao.' },
  { pct: 30, t: 'Nhận hàng & bàn giao', d: 'Bàn giao tại salon hoặc giao tận nơi có bảo hiểm.' },
];

export default function WishlistSupport({ total }: { total: number }) {
  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-2">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Hỗ trợ toàn bộ sở hữu</p>
        <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">Quy Trình Mua Hàng &amp; Bàn Giao 3 Bước</h2>
        <ol className="mt-5 space-y-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="rounded-lg border border-stone-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-[#0f1f3d]">0{i + 1}. {s.t} ({s.pct}%)</p>
                {total > 0 && <span className="text-xs font-semibold text-[#9a7b3c]">{formatVND(Math.round((total * s.pct) / 100))}</span>}
              </div>
              <p className="mt-1 text-[11px] text-stone-500">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">Chuyên viên tư vấn riêng</p>
        <h2 className="mt-2 font-display text-3xl text-[#0f1f3d]">Người Đồng Hành Cùng Bạn</h2>
        <div className="mt-5 rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0f1f3d] font-display text-lg text-white">JL</span>
            <div>
              <p className="font-display text-lg text-[#0f1f3d]">Jean-Luc Veyrat</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Chuyên viên tư vấn cấp cao · Genève &amp; Việt Nam</p>
            </div>
          </div>
          <p className="mt-3 text-xs italic leading-relaxed text-stone-600">“Mỗi chiếc đồng hồ nên được chọn bằng cảm xúc và hiểu biết. Tôi luôn sẵn sàng đồng hành cùng bạn.”</p>
          <div className="mt-4 flex gap-2 text-[11px] font-medium uppercase tracking-wider">
            <a href="tel:+41228199000" className="rounded bg-[#0f1f3d] px-4 py-2.5 text-white">Trò chuyện trực tiếp</a>
            <Link href="/#salon" className="rounded border border-stone-300 px-4 py-2.5">
                Tư vấn qua video
                </Link>
          </div>
        </div>
      </div>
    </section>
  );
}