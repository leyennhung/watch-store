 'use client';

import { useState } from 'react';
import Link from 'next/link';

import { useAuth } from '@/features/auth/hooks/useAuth';

export default function RegisterForm() {
  const { loading, error, handleRegister } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function onSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setValidationError('');

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim();
    const normalizedPhone = phone.trim();

    if (!normalizedName) {
      setValidationError('Vui lòng nhập họ và tên.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setValidationError('Email không hợp lệ.');
      return;
    }

    if (!/^\+?[0-9\s.-]{9,16}$/.test(normalizedPhone)) {
      setValidationError('Số điện thoại không hợp lệ.');
      return;
    }

    if (password.length < 8) {
      setValidationError('Mật khẩu phải có ít nhất 8 ký tự.');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Mật khẩu xác nhận không khớp.');
      return;
    }

    await handleRegister({
      fullName: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      password,
    });
  }

  const inputClassName =
    'w-full rounded-md border border-gray-300 px-3 py-2 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10';

  const passwordInputClassName =
    'w-full rounded-md border border-gray-300 py-2 pl-3 pr-12 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10';

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">
          Tạo tài khoản
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Tham gia HORLOGE Genève để bắt đầu trải nghiệm.
        </p>
      </div>

      {(validationError || error) && (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-md bg-red-50 p-3 text-sm text-red-600"
        >
          {validationError || error}
        </p>
      )}

      {/* Họ và tên */}
      <div>
        <label
          htmlFor="register-name"
          className="mb-1 block text-sm font-medium"
        >
          Họ và tên
        </label>
        <input
          id="register-name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          maxLength={100}
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          className={inputClassName}
          placeholder="Nguyễn Văn A"
        />
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="register-email"
          className="mb-1 block text-sm font-medium"
        >
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClassName}
          placeholder="you@example.com"
        />
      </div>

      {/* Số điện thoại */}
      <div>
        <label
          htmlFor="register-phone"
          className="mb-1 block text-sm font-medium"
        >
          Số điện thoại
        </label>
        <input
          id="register-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className={inputClassName}
          placeholder="0900123456"
        />
      </div>

      {/* Mật khẩu */}
      <div>
        <label
          htmlFor="register-password"
          className="mb-1 block text-sm font-medium"
        >
          Mật khẩu
        </label>

        <div className="relative">
          <input
            id="register-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={passwordInputClassName}
            placeholder="Ít nhất 8 ký tự"
          />

          <button
            type="button"
            onClick={() => setShowPassword((previous) => !previous)}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex items-center justify-center rounded-r-md px-3 text-gray-500 transition hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black"
          >
            {showPassword ? (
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

      {/* Xác nhận mật khẩu */}
      <div>
        <label
          htmlFor="confirm-password"
          className="mb-1 block text-sm font-medium"
        >
          Xác nhận mật khẩu
        </label>

        <div className="relative">
          <input
            id="confirm-password"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className={passwordInputClassName}
            placeholder="Nhập lại mật khẩu"
          />

          <button
            type="button"
            onClick={() =>
              setShowConfirmPassword((previous) => !previous)
            }
            aria-label={
              showConfirmPassword
                ? 'Ẩn mật khẩu xác nhận'
                : 'Hiện mật khẩu xác nhận'
            }
            aria-pressed={showConfirmPassword}
            className="absolute inset-y-0 right-0 flex items-center justify-center rounded-r-md px-3 text-gray-500 transition hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black"
          >
            {showConfirmPassword ? (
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

      {/* Nút đăng ký */}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-black px-4 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
      </button>

      <p className="text-center text-sm text-gray-600">
        Đã có tài khoản?{' '}
        <Link
          href="/login"
          className="font-medium text-black underline underline-offset-4"
        >
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
