import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';

const linkGroups = [
  {
    title: 'Khám phá',
    links: [{ label: 'Tất cả đồng hồ', href: '/products' }],
  },
  {
    title: 'Tài khoản',
    links: [
      { label: 'Thông tin tài khoản', href: '/profile' },
      { label: 'Đơn hàng của tôi', href: '/orders' },
      { label: 'Danh sách yêu thích', href: '/wishlist' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-[#c5a76a]/50 bg-[#0b1730] text-stone-100">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-x-8 gap-y-9 py-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.9fr_1.15fr] lg:py-14">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" aria-label="HORLOGE, về trang chủ" className="inline-block text-white hover:text-[#e5c98e]">
              <span className="block font-display text-3xl leading-none tracking-[0.18em]">HORLOGE</span>
              <span className="mt-2 block text-[10px] font-semibold tracking-[0.23em] text-[#e5c98e]">GENÈVE</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-300">
              Khám phá các mẫu đồng hồ theo thương hiệu và phong cách.
            </p>
          </div>

          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold text-white">{group.title}</h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition-colors hover:text-[#e5c98e] hover:underline hover:underline-offset-4">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <Link href="/warranty" className="group flex items-start gap-3 self-start rounded-2xl border border-white/15 bg-white/5 p-4 transition hover:border-[#e5c98e]/60 hover:bg-white/10 sm:col-span-2 lg:col-span-1">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e5c98e] text-[#0b1730]">
              <ShieldCheck size={18} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-white">Tra cứu bảo hành</span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-300">Kiểm tra thông tin bảo hành bằng số serial.</span>
            </span>
            <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-[#e5c98e] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="border-t border-white/15 py-4 text-center text-xs text-slate-300">
          © {new Date().getFullYear()} HORLOGE. Bảo lưu mọi quyền.
        </div>
      </div>
    </footer>
  );
}
