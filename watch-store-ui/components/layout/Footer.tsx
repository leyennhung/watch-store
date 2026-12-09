const cols = [
  { h: 'Hệ thống salon', items: ['GENÈVE: 40 Rue du Rhône', 'PARIS: 12 Place Vendôme', 'LONDON: 14 New Bond Street', 'TOKYO: Ginza 5-Chome', 'NEW YORK: 745 Fifth Avenue'] },
  { h: 'Khám phá', items: ['Haute Horlogerie', 'Khoa Lưu Trữ Calibre', 'Cẩm Nang Đồng Hồ', 'Xác Thực Nhãn', 'Đặt Lịch Salon'] },
];

export default function Footer() {
  return (
    <footer className="bg-[#0b1730] text-white/70">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 text-xs md:grid-cols-4">
        <div>
          <span className="font-display text-xl tracking-[0.3em] text-white">HORLOGE</span>
          <p className="mt-4 max-w-[220px] leading-relaxed">Dấn cao cấp chế tác thủ công từ Genève. Calibre chúng tôi được đặt theo tinh thần bền bỉ.</p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold uppercase tracking-wider text-white">Ưu đãi độc quyền</h4>
          <p className="mb-3">Nhận thông tin ra mắt và lời mời sự kiện.</p>
          <div className="flex overflow-hidden rounded border border-white/20">
            <input placeholder="Email của bạn" className="w-full bg-transparent px-3 py-2 outline-none placeholder:text-white/40" />
            <button className="bg-[#9a7b3c] px-3 text-white">Đăng ký</button>
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.h}>
            <h4 className="mb-3 font-semibold uppercase tracking-wider text-white">{c.h}</h4>
            <ul className="space-y-2">{c.items.map((i) => <li key={i}><a href="#" className="hover:text-white">{i}</a></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 px-6 py-5 text-center text-[11px] text-white/50">
        © 2026 HORLOGE Genève SA. Bảo lưu mọi quyền.
      </div>
    </footer>
  );
}