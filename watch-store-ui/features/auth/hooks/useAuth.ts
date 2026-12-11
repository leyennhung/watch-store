
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/features/auth/services/auth.service';
import type {LoginRequest, RegisterRequest} from '@/features/auth/types/auth.type';
import { setAuthUser } from '@/lib/auth/user-storage';
import { getLoginRedirect } from '@/features/auth/utils/login-redirect';
import { useQueryClient } from '@tanstack/react-query';
import { authSession } from '@/lib/auth/auth-session';
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Đã xảy ra lỗi. Vui lòng thử lại.';
}

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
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
      const user = await authService.login(payload);

      // Lưu roles và permissions để Sidebar/Guard sử dụng.
      setAuthUser(user);

      // Điều hướng theo role.
      router.replace(getLoginRedirect(user));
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

      router.replace('/resend-verification?registered=1');
      return true;
    } catch (err) {
      setError(getErrorMessage(err));
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout(): Promise<void> {
    // Ngăn gọi logout nhiều lần
    if (authSession.isLoggingOut()) return;

    // Ngăn request cũ cập nhật dữ liệu
    authSession.beginLogout();

    setLoading(true);
    setError('');
    setNotice('');

    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        cache: 'no-store',
      });

      if (!response.ok) {
        console.error(
          'Không thể thu hồi phiên đăng nhập trên máy chủ.',
        );
      }
    } catch (err) {
      console.error(
        'Không thể kết nối để thu hồi phiên đăng nhập:',
        err,
      );
    } finally {
      try {
        // Xóa Token và Cookie User
        authService.logout();

        // Hủy các Cart query đang thực hiện
        // await queryClient.cancelQueries({
        //   queryKey: ['cart'],
        // });

        // Xóa toàn bộ Cart cache
        // queryClient.removeQueries({
        //   queryKey: ['cart'],
        // });

      }finally {
        try {
       // Hủy toàn bộ query đang thực hiện.
        await queryClient.cancelQueries();

      } finally {
        // Xóa toàn bộ query và mutation cache.
        queryClient.clear();
        setLoading(false);

        // Tải lại ứng dụng
        window.location.replace('/login');
      }
    }
  }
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
