import type { Metadata } from 'next';
import AuthTabs from '@/features/auth/components/AuthTabs';
import RegisterAside from '@/features/auth/components/RegisterAside';
import RegisterForm from '@/features/auth/components/RegisterForm';
import { ShieldIcon } from '@/features/auth/components/icons';
import { allProducts } from '@/lib/products';
import { mainImage } from '@/lib/format';

export const metadata: Metadata = { title: 'Đăng ký tài khoản cùng HORLOGE Geneve' };

export default function RegisterPage() {
  const hero = allProducts[0];
  return (
    <main className="min-h-screen bg-[#fbf8f2] px-4 py-8 md:px-10">
      <div className="mx-auto flex max-w-6xl items-center justify-between pb-6 text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-600">
        <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#9a7b3c]" />Genève · Manufacture Horlogère Suisse</span>
        <span className="flex items-center gap-3"><span className="flex items-center gap-1 normal-case tracking-normal"><ShieldIcon width={13} height={13} /> Swiss Vault Protocol</span><span className="text-stone-300">/</span>REF. HG-2025</span>
      </div>

      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-[5fr_7fr]">
        <RegisterAside image={mainImage(hero)} alt={hero.name} />
        <section className="p-8 md:p-10">
          <AuthTabs active="register" variant="underline" />
          <h2 className="mt-10 font-display text-2xl text-[#0f1f3d]">Tạo Hồ Sơ Hội Viên Mới</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-600">
            Khởi đầu hành trình sở hữu những cỗ máy thời gian độc bản và tận hưởng chuỗi dịch vụ cá nhân hóa.
          </p>
          <RegisterForm />
        </section>
      </div>
    </main>
  );
}