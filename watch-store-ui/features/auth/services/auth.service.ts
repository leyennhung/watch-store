import { http, ApiError } from '@/lib/http/http-client';
import { tokenStorage } from '@/lib/http/token';

import type {
  ForgotPasswordRequest,
  LoginRequest,
  LoginUser,
  PasswordResetMessage,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest,
  VerifyPasswordResetOtpRequest,
  VerifyPasswordResetOtpResponse,
} from '@/features/auth/types/auth.type';
import { clearAuthUser, setAuthUser } from '@/lib/auth/user-storage';
import { authSession } from '@/lib/auth/auth-session';

export const authService = {
  async register(payload: RegisterRequest,): Promise<RegisterResponse> {
    return http.post<RegisterResponse>(
      '/auth/register', payload,
      { skipAuth: true, skipRefresh: true },
    );
  },

  /**
   * Đăng nhập qua route Next.js /api/auth/login.
   * Token được route ghi vào Cookie (refresh_token là HttpOnly); JS chỉ nhận thông tin user.
   */
  async login(payload: LoginRequest): Promise<LoginUser> {
    let response: Response;

    try {
      response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        cache: 'no-store',
        credentials: 'same-origin',
      });
    } catch {
      throw new ApiError(
        'Không thể kết nối đến máy chủ.',
        0, undefined, undefined, 'NETWORK',
      );
    }

    const body = await response.json().catch(() => null);

    if (!response.ok) {
      throw new ApiError(
        body?.message ?? 'Đăng nhập thất bại.',
        response.status, undefined, undefined, 'HTTP',
      );
    }

    const user = body as LoginUser;

    // Mở phiên mới: nếu trước đó expireSession() chạy khi đang ở /login
    // (không reload trang), loggingOut vẫn = true và mọi request sau login sẽ bị chặn.
    authSession.start();

    // Lưu thông tin user, bao gồm roles và permissions
    setAuthUser(user);

    return user;
  },

  logout(): void {
    // Vô hiệu hóa các request thuộc phiên cũ
    authSession.invalidate();
    
    // Xóa thông tin xác thực
    tokenStorage.clear();
    clearAuthUser();
  },

  async verifyEmail(token: string): Promise<string> {
    return http.post<string>(
      '/auth/verify-email', { token },
      { skipAuth: true, skipRefresh: true },
    );
  },

  sendPasswordResetOtp(payload: ForgotPasswordRequest) {
    return http.post<PasswordResetMessage>(
      '/auth/forgot-password/send-otp', payload, { skipAuth: true, skipRefresh: true },
    );
  },

  resendVerification(email: string) {
    return http.post<{ message: string }>(
      '/auth/resend-verification', { email }, { skipAuth: true, skipRefresh: true },
    );
  },

  verifyPasswordResetOtp(payload: VerifyPasswordResetOtpRequest) {
    return http.post<VerifyPasswordResetOtpResponse>(
      '/auth/forgot-password/verify-otp', payload, { skipAuth: true, skipRefresh: true },
    );
  },

  resetPassword(payload: ResetPasswordRequest) {
    return http.post<PasswordResetMessage>(
      '/auth/forgot-password/reset', payload, { skipAuth: true, skipRefresh: true },
    );
  },
};
