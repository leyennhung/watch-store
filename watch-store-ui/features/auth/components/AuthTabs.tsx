import Link from 'next/link';

type Props = { active: 'login' | 'register'; variant: 'underline' | 'pill' };

export default function AuthTabs({ active, variant }: Props) {
  if (variant === 'pill') {
    const cls = (on: boolean) =>
      `rounded-md px-4 py-2 text-sm font-medium transition ${
        on ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
      }`;
    return (
      <nav aria-label="Đăng nhập hoặc đăng ký" className="inline-flex rounded-lg bg-stone-100 p-1">
        <Link href="/login" aria-current={active === 'login' ? 'page' : undefined} className={cls(active === 'login')}>
          Đăng nhập
        </Link>
        <Link href="/register" aria-current={active === 'register' ? 'page' : undefined} className={cls(active === 'register')}>
          Đăng ký
        </Link>
      </nav>
    );
  }

  const cls = (on: boolean) =>
    `pb-2 text-lg font-medium ${
      on ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-400 hover:text-stone-700'
    }`;
  return (
    <nav aria-label="Đăng nhập hoặc đăng ký" className="flex gap-8">
      <Link href="/register" aria-current={active === 'register' ? 'page' : undefined} className={cls(active === 'register')}>
        Đăng ký
      </Link>
      <Link href="/login" aria-current={active === 'login' ? 'page' : undefined} className={cls(active === 'login')}>
        Đăng nhập
      </Link>
    </nav>
  );
}