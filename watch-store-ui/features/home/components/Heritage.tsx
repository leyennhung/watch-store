const pillars = [
  {
    n: '01',
    t: 'Thiết kế đẹp',
    d: 'Nhiều kiểu dáng phù hợp đi học, đi làm và đi chơi.',
  },
  {
    n: '02',
    t: 'Chất liệu bền',
    d: 'Sử dụng vật liệu phù hợp cho nhu cầu đeo hằng ngày.',
  },
  {
    n: '03',
    t: 'Dễ dàng lựa chọn',
    d: 'Đa dạng mẫu mã, màu sắc và kích thước cho bạn.',
  },
];

export default function Heritage({
  image = 'https://img.vuahanghieu.com/unsafe/0x0/left/top/smart/filters:quality(90)/https://admin.vuahanghieu.com/upload/news/content/2025/05/dong-ho-che-tac-la-gi-1-jpg-1747888812-22052025114012.jpg',
}: {
  image?: string;
}) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
            Về sản phẩm
          </p>

          <h2 className="mt-3 font-display text-4xl leading-tight text-[#0f1f3d]">
            Chọn Đồng Hồ
            <em className="text-[#9a7b3c]">
              {' '}Phù Hợp Với Bạn.
            </em>
          </h2>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-600">
            Khám phá các mẫu đồng hồ với nhiều kiểu dáng và màu sắc khác nhau.
            Dù đi học, đi làm hay đi chơi, bạn đều có thể tìm được chiếc đồng hồ
            phù hợp với nhu cầu và phong cách của mình.
          </p>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-stone-300 shadow-lg">
          <img
            src={image}
            alt="Các mẫu đồng hồ đeo tay"
            className="h-full w-full object-cover"
          />
          <div className="absolute bottom-3 left-3 right-3 flex justify-between rounded bg-white/90 px-4 py-2 text-[10px]">
            <span>Đồng hồ đeo tay</span>
            <span className="text-[#9a7b3c]">Phong cách hằng ngày</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {pillars.map((p) => (
          <div
            key={p.n}
            className="rounded-lg border border-stone-200 bg-white p-5"
          >
            <p className="font-display text-2xl text-[#9a7b3c]">
              {p.n}
            </p>
            <h3 className="mt-2 text-sm font-semibold text-[#0f1f3d]">
              {p.t}
            </h3>
            <p className="mt-1 text-xs text-stone-500">
              {p.d}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}