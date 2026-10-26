'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { authService } from '@/features/auth/services/auth.service';
import type {
  LoginRequest,
  RegisterRequest,
} from '@/features/auth/types/auth.type';

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Đã xảy ra lỗi. Vui lòng thử lại.';
}

export function useAuth() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function handleLogin(
    payload: LoginRequest,
  ): Promise<boolean> {
    setLoading(true);
    setError('');
    setNotice('');

    try {
      await authService.login(payload);
      router.replace('/');
      router.refresh();
      return true;
    } catch (err) {
      setError(getErrorMessage(err));
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(
    payload: RegisterRequest,
  ): Promise<boolean> {
    setLoading(true);
    setError('');
    setNotice('');

    try {
      const result = await authService.register(payload);

      setNotice(
        result.message ||
          'Đăng ký thành công. Vui lòng kiểm tra email để xác thực tài khoản.',
      );

      router.push('/login?registered=1');
      return true;
    } catch (err) {
      setError(getErrorMessage(err));
      return false;
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    authService.logout();
    router.replace('/login');
    router.refresh();
  }

  function clearMessages() {
    setError('');
    setNotice('');
  }

  return {
    loading,
    error,
    notice,
    handleLogin,
    handleRegister,
    handleLogout,
    clearMessages,
  };
}