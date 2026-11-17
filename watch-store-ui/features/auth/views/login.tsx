import type { Metadata } from 'next';
import AuthTabs from '@/features/auth/components/AuthTabs';
import LoginAside from '@/features/auth/components/LoginAside';
import LoginForm from '@/features/auth/components/LoginForm';
import { allProducts } from '@/lib/products';
import { mainImage } from '@/lib/format';

export const metadata: Metadata = { title: 'Đăng nhập — HORLOGE' };

export default function LoginPage() {
  const hero = allProducts[0];
  return (
    <main className="min-h-screen bg-stone-50 px-4 py-8 md:px-10 md:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-xl border border-stone-200 bg-white md:grid-cols-[5fr_6fr]">
        <LoginAside image={mainImage(hero)} alt={hero.name} />
        <section className="p-8 md:p-12">
          <AuthTabs active="login" variant="pill" />
          <h1 className="mt-8 text-3xl font-semibold text-stone-900">Đăng nhập</h1>
          <p className="mt-2 text-sm text-stone-600">
            Nhập email và mật khẩu để tiếp tục mua sắm.
          </p>
          <div className="mt-6">
            <LoginForm />
          </div>
        </section>
      </div>
    </main>
  );
}