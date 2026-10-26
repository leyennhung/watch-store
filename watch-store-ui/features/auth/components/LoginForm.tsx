'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { useAuth } from '@/features/auth/hooks/useAuth';

export default function LoginForm() {
  const { loading, error, handleLogin } = useAuth();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const registered = searchParams.get('registered') === '1';
  const expired = searchParams.get('expired') === '1';
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    await handleLogin({
      email: email.trim(),
      password,
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">
          Đăng nhập
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Chào mừng bạn trở lại với HORLOGE Genève.
        </p>
      </div>

      {registered && (
        <p role="status" className="text-sm text-green-700">
          Đăng ký thành công. Vui lòng kiểm tra email để xác thực tài khoản.
        </p>
      )}

      {expired && (
        <p role="status" className="text-sm text-amber-700">
          Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div>
        <label htmlFor="login-email" className="mb-1 block text-sm">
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
          className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
          placeholder="you@example.com"
        />
      </div>

      <div>
  <label
    htmlFor="login-password"
    className="mb-1 block text-sm"
  >
    Mật khẩu
  </label>

  <div className="relative">
    <input
      id="login-password"
      name="password"
      type={showPassword ? 'text' : 'password'}
      autoComplete="current-password"
      required
      value={password}
      onChange={(event) => setPassword(event.target.value)}
      className="w-full rounded-md border py-2 pl-3 pr-12 outline-none focus:ring-2 focus:ring-black"
      placeholder="Nhập mật khẩu"
    />

    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
      aria-pressed={showPassword}
      className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-black"
    >
      {showPassword ? (
        // Icon con mắt bị gạch
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.3 4.1 9 7-.3 1.2-1 2.3-2 3.3" />
          <path d="M6.2 6.2C3.8 7.7 2.4 10 2 12c.7 2.9 4 7 10 7 1.2 0 2.3-.2 3.3-.6" />
        </svg>
      ) : (
        // Icon con mắt
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  </div>
</div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-black px-4 py-3 text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>

      <p className="text-center text-sm text-gray-600">
        Chưa có tài khoản?{' '}
        <Link
          href="/register"
          className="font-medium text-black underline"
        >
          Đăng ký ngay
        </Link>
      </p>
    </form>
  );
}