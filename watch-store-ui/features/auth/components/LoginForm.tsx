'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { useAuth } from '@/features/auth/hooks/useAuth';
import { EyeIcon, EyeOffIcon, FacebookIcon, GoogleIcon } from './icons';

export default function LoginForm() {
  const { loading, error, handleLogin } = useAuth();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const registered = searchParams.get('registered') === '1';
  const expired = searchParams.get('expired') === '1';
  const googleStatus = searchParams.get('google');
  const facebookStatus = searchParams.get('facebook');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await handleLogin({
      email: email.trim(),
      password,
    });
  }

  return (
    <div className="space-y-5">
      {/* Thông báo */}
      <div aria-live="polite" className="space-y-3 empty:hidden">
        {!error && facebookStatus && (
          <div role="status" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {facebookStatus === 'existing'
              ? 'Email này đã có tài khoản. Hãy đăng nhập theo cách bạn thường dùng, rồi liên kết Facebook trong Thông tin tài khoản.'
              : facebookStatus === 'cancelled' ? 'Bạn đã hủy đăng nhập Facebook.'
                  : facebookStatus === 'forbidden' ? 'Tài khoản này không thể đăng nhập Facebook. Hãy kiểm tra quyền chia sẻ email.'
                    : facebookStatus === 'session' ? 'Hãy đăng nhập lại trước khi liên kết Facebook.'
                      : 'Không thể đăng nhập bằng Facebook. Vui lòng thử lại.'}
          </div>
        )}
        {!error && googleStatus && (
          <p role="status" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {googleStatus === 'existing'
              ? 'Email này đã có tài khoản. Hãy đăng nhập bằng mật khẩu, rồi mở Thông tin tài khoản để liên kết Google.'
              : googleStatus === 'cancelled' ? 'Bạn đã hủy đăng nhập Google.'
                : googleStatus === 'session' ? 'Hãy đăng nhập lại trước khi liên kết Google.'
                  : googleStatus === 'forbidden' ? 'Tài khoản này không thể đăng nhập bằng Google.'
                    : 'Không thể đăng nhập bằng Google. Vui lòng thử lại.'}
          </p>
        )}
        {registered && !error && (
          <p role="status" className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            Bạn đã đăng ký xong. Hãy kiểm tra email để xác nhận tài khoản nhé.
          </p>
        )}
        {expired && (
          <p role="status" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
            Phiên đăng nhập đã hết hạn. Bạn vui lòng đăng nhập lại.
          </p>
        )}
        {error && (
          <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <p>{error}</p>
            {error === 'Tài khoản chưa được xác thực email' && (
              <p className="mt-1">
                Hãy kiểm tra hộp thư để kích hoạt tài khoản.{' '}
                <Link href="/resend-verification" className="font-semibold underline">Gửi lại email xác minh</Link>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Form đăng nhập */}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-1 block text-sm font-medium text-stone-700">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-900 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
            placeholder="ban@example.com"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="login-password" className="block text-sm font-medium text-stone-700">
              Mật khẩu
            </label>
            <Link href="/forgot-password" className="text-sm text-stone-500 hover:text-stone-900 hover:underline">
              Quên mật khẩu?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-md border border-stone-300 py-2 pl-3 pr-10 text-sm text-stone-900 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
              placeholder="Nhập mật khẩu"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-400 hover:text-stone-700"
            >
              {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      {/* Phân cách */}
      <div className="relative flex items-center justify-center">
        <div className="w-full border-t border-stone-200" />
        <span className="absolute bg-white px-3 text-xs text-stone-400">hoặc</span>
      </div>

      {/* Đăng nhập bằng mạng xã hội */}
      <div className="grid grid-cols-2 gap-3">
        <a
          href="/api/auth/google"
          className="flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <GoogleIcon />
          <span>Google</span>
        </a>
        <a
          href="/api/auth/facebook"
          className="flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <FacebookIcon />
          <span>Facebook</span>
        </a>
      </div>

      <p className="text-center text-sm text-stone-600">
        Chưa có tài khoản?{' '}
        <Link href="/register" className="font-semibold text-stone-900 hover:underline">
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}
