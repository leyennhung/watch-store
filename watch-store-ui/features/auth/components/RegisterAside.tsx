import { SparkIcon } from './icons';

const perks = [
  'Cập nhật sớm nhất thông báo về các mẫu đồng hồ mới ra mắt.',
  'Nhận thông báo ưu đãi đặc biệt và voucher giảm giá dành riêng cho thành viên.',
  'Lưu trữ lịch sử mua hàng và dễ dàng quản lý thông tin bảo hành trực tuyến.',
  'Đội ngũ hỗ trợ và tư vấn chọn mẫu 24/7 nhanh chóng, tận tâm.',
];

export default function RegisterAside({ image, alt }: { image: string; alt: string }) {
  return (
    <aside className="flex flex-col justify-between bg-gradient-to-b from-[#0f1f3d] to-[#0b1730] p-8 text-white md:p-10">
      <div>
        <span className="inline-block rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#e6c980]">
          ♛ Cercle des Connaisseurs
        </span>
        <h1 className="mt-6 font-display text-3xl leading-tight md:text-4xl">Tạo tài khoản để trải nghiệm mua sắm tốt hơn</h1>
        <p className="mt-5 text-sm leading-relaxed text-white/60">
          Đăng ký ngay để nhận các thông tin ưu đãi hấp dẫn và dễ dàng theo dõi đơn hàng của bạn.
        </p>

        <figure className="relative mt-8 rounded-2xl bg-white/5 p-2.5">
          <img src={image} alt={alt} className="aspect-square w-full rounded-xl object-cover" />
          <figcaption className="absolute inset-x-5 bottom-5 flex items-center justify-between rounded-lg bg-[#0f1f3d]/85 px-4 py-3 backdrop-blur">
            <span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.15em] text-[#e6c980]">Pièce unique</span>
              <span className="font-display text-lg italic">Aétos Squelette No. 01</span>
            </span>
            <SparkIcon className="text-[#e6c980]" />
          </figcaption>
        </figure>
      </div>

      <div className="mt-8">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e6c980]">Đặc quyền thành viên</h2>
        <ul className="mt-4 space-y-4 text-xs leading-relaxed text-white/80">
          {perks.map((t) => (
            <li key={t} className="flex gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#e6c980]">✦</span>
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex justify-between text-[10px] uppercase tracking-[0.15em] text-white/40">
          <span>Manufacture Horlogerie Art</span><span>Est. 1888</span>
        </div>
      </div>
    </aside>
  );
}