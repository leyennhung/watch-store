import type { Metadata } from 'next';
import ForgotPasswordForm from '@/features/auth/components/ForgotPasswordForm';
import LoginAside from '@/features/auth/components/LoginAside';
import { AUTH_IMAGE } from '@/features/auth/constants/constants';

export const metadata: Metadata = { title: 'Quên mật khẩu — HORLOGE Geneve' };

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-[#fbf8f2] px-4 py-8 md:px-10 md:py-12">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-[5fr_7fr]">
        <LoginAside image={AUTH_IMAGE.src} alt={AUTH_IMAGE.alt} />
        <ForgotPasswordForm />
      </div>
    </main>
  );
}
