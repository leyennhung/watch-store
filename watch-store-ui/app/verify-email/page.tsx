'use client';

import Link from 'next/link';
import { MailCheck, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { authService } from '@/features/auth/services/auth.service';

export default function VerifyEmailPage() {
  const [pending, setPending] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');

  async function verify() {
    if (pending) return;
    const token = new URLSearchParams(window.location.search).get('token');
    if (!token) {
      setError('Link xác minh thiếu mã xác thực. Vui lòng yêu cầu email mới.');
      return;
    }
    setPending(true);
    setError('');
    try {
      await authService.verifyEmail(token);
      setVerified(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể xác minh email.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-[70vh] place-items-center bg-[#fbf8f2] px-4 py-12">
      <section className="w-full max-w-lg overflow-hidden rounded-3xl border border-stone-200 bg-white text-[#0f1f3d] shadow-lg">
        <header className="bg-gradient-to-br from-[#1c365d] to-[#0f1f3d] px-6 py-8 text-white sm:px-9">
          <span className="mb-5 inline-grid size-12 place-items-center rounded-2xl bg-[#e5c98e] text-[#0f1f3d]">
            {verified ? <ShieldCheck aria-hidden="true" /> : <MailCheck aria-hidden="true" />}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl">{verified ? 'Email đã được xác minh' : 'Xác minh email'}</h1>
        </header>
        <div className="space-y-5 px-6 py-7 sm:px-9">
        {verified ? (
          <>
            <p role="status" className="text-sm text-stone-600">Tài khoản đã sẵn sàng. Bạn có thể đăng nhập ngay.</p>
            <Link href="/login" className="inline-block rounded-full bg-[#0f1f3d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#16305c]">Đăng nhập</Link>
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-stone-600">Xác nhận địa chỉ email để kích hoạt tài khoản HORLOGE của bạn.</p>
            <button type="button" disabled={pending} onClick={() => void verify()}
              className="rounded-full bg-[#0f1f3d] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
              {pending ? 'Đang xác minh…' : 'Xác minh tài khoản'}
            </button>
            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p>{error}</p>
                <Link href="/resend-verification" className="mt-2 inline-block font-semibold underline">
                  Gửi lại email xác minh
                </Link>
              </div>
            )}
          </>
        )}
        </div>
      </section>
    </main>
  );
}
