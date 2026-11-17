'use client';

import { useState } from 'react';
import Link from 'next/link';

import { useAuth } from '@/features/auth/hooks/useAuth';
import { EyeIcon, EyeOffIcon, FacebookIcon, GoogleIcon } from './icons';

const inputClass =
  'w-full rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-900 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900';
const passwordInputClass =
  'w-full rounded-md border border-stone-300 py-2 pl-3 pr-10 text-sm text-stone-900 outline-none transition focus:border-stone-900 focus:ring-1 focus:ring-stone-900';
const labelClass = 'mb-1 block text-sm font-medium text-stone-700';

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

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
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
      setValidationError('Email chưa đúng, bạn kiểm tra lại nhé.');
      return;
    }

    if (!/^\+?[0-9\s.-]{9,16}$/.test(normalizedPhone)) {
      setValidationError('Số điện thoại chưa đúng, bạn kiểm tra lại nhé.');
      return;
    }

    if (password.length < 8) {
      setValidationError('Mật khẩu cần có ít nhất 8 ký tự.');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Hai mật khẩu chưa giống nhau.');
      return;
    }

    await handleRegister({
      fullName: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      password,
    });
  }

  const handleOAuthLogin = (provider: 'google' | 'facebook') => {
    window.location.href = `/api/auth/${provider}`;
  };

  return (
    <div className="space-y-5">
      {/* Thông báo lỗi */}
      <div aria-live="polite" className="empty:hidden">
        {(validationError || error) && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {validationError || error}
          </p>
        )}
      </div>

      {/* Form đăng ký */}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="register-name" className={labelClass}>Họ và tên</label>
          <input
            id="register-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
            placeholder="Nguyễn Văn A"
          />
        </div>

        <div>
          <label htmlFor="register-email" className={labelClass}>Email</label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="ban@example.com"
          />
        </div>

        <div>
          <label htmlFor="register-phone" className={labelClass}>Số điện thoại</label>
          <input
            id="register-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
            placeholder="0900123456"
          />
        </div>

        <div>
          <label htmlFor="register-password" className={labelClass}>Mật khẩu</label>
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={passwordInputClass}
              placeholder="Ít nhất 8 ký tự"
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

        <div>
          <label htmlFor="confirm-password" className={labelClass}>Nhập lại mật khẩu</label>
          <div className="relative">
            <input
              id="confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={passwordInputClass}
              placeholder="Nhập lại mật khẩu"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? 'Ẩn mật khẩu nhập lại' : 'Hiện mật khẩu nhập lại'}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-400 hover:text-stone-700"
            >
              {showConfirmPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
        </button>
      </form>

      {/* Phân cách */}
      <div className="relative flex items-center justify-center">
        <div className="w-full border-t border-stone-200" />
        <span className="absolute bg-white px-3 text-xs text-stone-400">hoặc</span>
      </div>

      {/* Đăng ký bằng mạng xã hội */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleOAuthLogin('google')}
          className="flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <GoogleIcon />
          <span>Google</span>
        </button>
        <button
          type="button"
          onClick={() => handleOAuthLogin('facebook')}
          className="flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <FacebookIcon />
          <span>Facebook</span>
        </button>
      </div>

      <p className="text-center text-sm text-stone-600">
        Đã có tài khoản?{' '}
        <Link href="/login" className="font-semibold text-stone-900 hover:underline">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}