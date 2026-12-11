'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { authService } from '@/features/auth/services/auth.service';

export default function ResendVerificationForm({ registered }: { registered: boolean }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    setPending(true);
    setMessage('');
    setError('');
    try {
      const response = await authService.resendVerification(email);
      setMessage(response.message);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Vui lòng thử lại.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fbf8f2] px-4 py-10">
      <section className="mx-auto max-w-lg rounded-2xl bg-white p-6 text-[#0f1f3d] shadow-sm sm:p-10">
        <h1 className="font-display text-3xl">
          {registered ? 'Kiểm tra email để xác minh tài khoản' : 'Gửi lại email xác minh'}
        </h1>
        {registered && (
          <div role="status" className="mt-4 space-y-2 text-sm leading-relaxed text-stone-600">
            <p>Tài khoản đã được tạo. Hãy mở email xác minh và bấm vào link để kích hoạt trước khi đăng nhập.</p>
            <p>Nếu chưa thấy thư, hãy kiểm tra mục Spam.</p>
          </div>
        )}
        {!registered && <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold">
            Email đã đăng ký
            <input name="email" type="email" autoComplete="email" required maxLength={255} disabled={pending}
              className="mt-2 w-full rounded-lg border border-stone-200 px-4 py-3" />
          </label>
          {message && <p role="status" className="text-sm text-stone-700">{message}</p>}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={pending}
            className="w-full rounded-full bg-[#0f1f3d] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
            {pending ? 'Đang gửi yêu cầu…' : 'Gửi lại email'}
          </button>
        </form>}
        <Link href={registered ? '/login?registered=1' : '/login'} className="mt-5 inline-block text-sm font-semibold text-[#8a6a2d] hover:underline">Về trang đăng nhập</Link>
      </section>
    </main>
  );
}
