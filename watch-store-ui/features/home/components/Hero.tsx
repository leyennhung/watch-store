import Link from 'next/link';

const trust = [
  {
    title: '100% Chính hãng',
    description: 'Cam kết sản phẩm chính hãng, nguồn gốc rõ ràng',
  },
  {
    title: 'Miễn phí vận chuyển',
    description: 'Giao hàng miễn phí trên toàn quốc',
  },
  {
    title: 'Bảo hành uy tín',
    description: 'Chính sách bảo hành rõ ràng, an tâm sử dụng',
  },
];

export default function Hero() {
  return (
    <section className="bg-gradient-to-b from-[#fbf8f2] to-[#f3eee3]">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2">
        <div>
          <span className="inline-block rounded-full border border-[#9a7b3c]/40 bg-white/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
            Sản phẩm
          </span>
          <h1 className="mt-5 font-display text-5xl leading-tight text-[#0f1f3d] md:text-6xl">
            Đồng hồ cao cấp, <em className="text-[#9a7b3c]">Theo phong cách</em> Cho Riêng Bạn.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-stone-600">
            Khám phá bộ sưu tập đồng hồ với thiết kế tinh tế,
            kết hợp phong cách cổ điển và hiện đại.
            Tìm kiếm chiếc đồng hồ phù hợp với cá tính của bạn.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded bg-[#9a7b3c] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#80632c]"
            >
              Xem danh sách sản phẩm
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-stone-200 shadow-xl">
            <img src="https://image.donghohaitrieu.com/wp-content/uploads/2026/04/banner-bo-suu-tap-mathey-tissot-monsoon-square.jpg"
                  alt="Hero Image" className="h-full w-full object-cover" />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 border-t border-stone-200 px-6 py-6 sm:grid-cols-3">
        {trust.map((x) => (
          <div
            key={x.title}
            className="rounded-xl bg-white p-5 shadow-sm"
          >
            <p className="font-semibold uppercase tracking-wider text-[#0f1f3d]">
              {x.title}
            </p>
            <p className="mt-1 text-stone-500">{x.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}