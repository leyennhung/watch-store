import Link from 'next/link';
import { ShieldCheck, Barcode, CalendarCheck, Store, ArrowRight } from 'lucide-react';

const benefits = [
  {
    icon: Barcode,
    title: 'Tra cứu bằng số serial',
    description: 'Kiểm tra thông tin bảo hành của từng chiếc đồng hồ.',
  },
  {
    icon: CalendarCheck,
    title: 'Kiểm tra thời hạn bảo hành',
    description: 'Xem ngày kích hoạt, ngày hết hạn và thời gian bảo hành còn lại.',
  },
  {
    icon: Store,
    title: 'Hỗ trợ trực tiếp tại cửa hàng',
    description: 'Mang đồng hồ đến HORLOGE để được kiểm tra và hỗ trợ bảo hành.',
  },
];

export default function Warranty() {
  return (
    <section className="mx-4 my-10 rounded-2xl bg-[#0f1f3d] px-8 py-14 text-white md:mx-auto md:max-w-6xl">
      <div className="grid items-center gap-10 md:grid-cols-2">

        {/* Giới thiệu chức năng tra cứu bảo hành */}
        <div>
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c9a862]">
            <ShieldCheck size={15} />
            Dịch vụ hậu mãi HORLOGE
          </p>

          <h2 className="mt-3 font-display text-3xl leading-tight">
            An Tâm Sở Hữu, Trọn Vẹn Giá Trị Thời Gian.
          </h2>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">
            Dễ dàng tra cứu thông tin và thời hạn bảo hành đồng hồ bằng số serial.
            HORLOGE luôn đồng hành cùng bạn trong suốt hành trình sở hữu.
          </p>

          {/* Chuyển đến trang tra cứu bảo hành */}
          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
            <Link href="/warranty"
              className="inline-flex items-center gap-2 rounded bg-[#9a7b3c] px-5 py-3 font-medium transition hover:bg-[#b08d47]">
              Tra cứu bảo hành
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Các tiện ích của chức năng bảo hành */}
        <div className="space-y-3">
          {benefits.map(({ icon: Icon, title, description }) => (
            <div key={title}
              className="flex items-start gap-3 rounded-lg border border-white/15 p-4 text-xs transition hover:border-[#9a7b3c] hover:bg-white/5">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#9a7b3c]/15 text-[#c9a862]">
                <Icon size={19} strokeWidth={1.6} />
              </div>

              <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 leading-relaxed text-white/60">{description}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}