import type { Metadata } from 'next';
import AuthTabs from '@/features/auth/components/AuthTabs';
import RegisterAside from '@/features/auth/components/RegisterAside';
import RegisterForm from '@/features/auth/components/RegisterForm';
import { AUTH_IMAGE } from '@/features/auth/constants/constants';

export const metadata: Metadata = { title: 'Đăng ký — WINNIEE' };

export default function RegisterPage() {

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-8 md:px-10 md:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-xl border border-stone-200 bg-white md:grid-cols-[5fr_6fr]">
        <RegisterAside image={AUTH_IMAGE.src} alt={AUTH_IMAGE.alt} />
        <section className="p-8 md:p-12">
          <AuthTabs active="register" variant="pill" />
          <h1 className="mt-8 text-3xl font-semibold text-stone-900">Đăng kí tài khoản</h1>
          <p className="mt-2 text-sm text-stone-600">
            Điền thông tin bên dưới để mua sắm và theo dõi đơn hàng dễ hơn.
          </p>
          <div className="mt-6">
            <RegisterForm />
          </div>
        </section>
      </div>
    </main>
  );
}