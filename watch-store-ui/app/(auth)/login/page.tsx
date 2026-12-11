import { Metadata } from 'next';
import AuthTabs from '@/features/auth/components/AuthTabs';
import LoginAside from '@/features/auth/components/LoginAside';
import LoginForm from '@/features/auth/components/LoginForm';
import { AUTH_IMAGE } from '@/features/auth/constants/constants';

export const metadata: Metadata = { title: 'Đăng nhập — HORLOGE Geneve' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ registered?: string; passwordReset?: string }> }) {
  const { registered, passwordReset } = await searchParams;

  return (
    <main className="min-h-screen bg-[#fbf8f2] px-4 py-8 md:px-10 md:py-12">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-[5fr_7fr]">
        <LoginAside image={AUTH_IMAGE.src} alt={AUTH_IMAGE.alt} />
        <section className="p-8 md:p-12">
          <AuthTabs active="login" variant="pill" />
          {passwordReset === '1' && (
            <p role="status" className="mt-6 rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              Đã đặt lại mật khẩu. Vui lòng đăng nhập bằng mật khẩu mới.
            </p>
          )}
          {registered && (
            <p role="status" className="mt-6 rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              Tài khoản đã được tạo. Vui lòng kiểm tra email kích hoạt tài khoản trước khi đăng nhập.
            </p>
          )}
          <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a7b3c]">
            Espace privé ● Geneve
          </p>
          <h1 className="mt-2 font-display text-4xl text-[#0f1f3d] md:text-5xl">Đăng Nhập Tài Khoản</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-600">
            Vui lòng nhập thông tin tài khoản để mua hàng của quý khách.
          </p>
          <LoginForm />
        </section>
      </div>
    </main>
  );
}
