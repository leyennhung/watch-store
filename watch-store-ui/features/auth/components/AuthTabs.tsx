import Link from 'next/link';

type Props = { active: 'login' | 'register'; variant: 'underline' | 'pill' };

export default function AuthTabs({ active, variant }: Props) {
  if (variant === 'pill') {
    const cls = (on: boolean) =>
      `rounded px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${on ? 'bg-white text-[#0f1f3d] shadow-sm' : 'text-stone-500 hover:text-stone-800'}`;
    return (
      <nav aria-label="Đăng nhập hoặc đăng ký" className="inline-flex rounded-lg bg-[#f3efe6] p-1">
        <Link href="/login" aria-current={active === 'login' ? 'page' : undefined} className={cls(active === 'login')}>
          <span className="mr-2 text-[#9a7b3c]">{active === 'login' ? '●' : ''}</span>Đăng nhập hội viên
        </Link>
        <Link href="/register" aria-current={active === 'register' ? 'page' : undefined} className={cls(active === 'register')}>Tạo tài khoản mới</Link>
      </nav>
    );
  }
  const cls = (on: boolean) =>
    `pb-2 font-display text-xl ${on ? 'border-b-2 border-[#9a7b3c] text-[#0f1f3d]' : 'text-stone-400 hover:text-stone-700'}`;
  return (
    <div className="flex items-center justify-between gap-4">
      <nav aria-label="Đăng nhập hoặc đăng ký" className="flex gap-8">
        <Link href="/register" aria-current={active === 'register' ? 'page' : undefined} className={cls(active === 'register')}>Đăng Ký Hội Viên</Link>
        <Link href="/login" aria-current={active === 'login' ? 'page' : undefined} className={cls(active === 'login')}>Đăng Nhập</Link>
      </nav>
      <span className="rounded-full bg-[#f6ecd0] px-3 py-1 text-[11px] font-medium text-[#8a6a25]">● Concierge Trực Tuyến</span>
    </div>
  );
}