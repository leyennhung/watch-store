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

  const registered = searchParams.get('registered') === '1';
  const expired = searchParams.get('expired') === '1';
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await handleLogin({
      email: email.trim(),
      password,
    });
  }
  const handleOAuthLogin = (provider: 'google' | 'facebook') => {
    // Xử lý gọi API / Redirect đăng nhập mạng xã hội
    window.location.href = `/api/auth/${provider}`;
  };

  return (
    <div className="space-y-6">
      {/* Thông báo trạng thái */}
      <div aria-live="polite" className="space-y-3">
        {registered && (
          <p role="status" className="rounded-md bg-green-50 p-3 text-xs font-medium text-green-700 border border-green-200">
            Đăng ký thành công. Vui lòng kiểm tra email để xác thực tài khoản.
          </p>
        )}

        {expired && (
          <p role="status" className="rounded-md bg-amber-50 p-3 text-xs font-medium text-amber-700 border border-amber-200">
            Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-xs font-medium text-red-600 border border-red-200">
            {error}
          </p>
        )}
      </div>

      {/* Form đăng nhập */}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-1 block text-sm font-medium text-gray-700">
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
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-black focus:ring-1 focus:ring-black"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">
              Mật khẩu
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-gray-500 hover:text-black hover:underline"
            >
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
              className="w-full rounded-md border border-gray-300 py-2 pl-3 pr-10 text-sm text-gray-900 outline-none transition focus:border-black focus:ring-1 focus:ring-black"
              placeholder="Nhập mật khẩu"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-700"
            >
              {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      {/* Đường phân cách */}
      <div className="relative flex items-center justify-center">
        <div className="w-full border-t border-gray-200" />
        <span className="absolute bg-white px-3 text-xs text-gray-400 uppercase">Hoặc</span>
      </div>

      {/* Đăng nhập Mạng xã hội */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleOAuthLogin('google')}
          className="flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none"
        >
          <GoogleIcon />
          <span>Google</span>
        </button>

        <button
          type="button"
          onClick={() => handleOAuthLogin('facebook')}
          className="flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none"
        >
          <FacebookIcon />
          <span>Facebook</span>
        </button>
      </div>

      {/* Chuyển hướng trang Đăng ký */}
      <p className="text-center text-sm text-gray-600">
        Chưa có tài khoản?{' '}
        <Link href="/register" className="font-semibold text-black hover:underline">
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}