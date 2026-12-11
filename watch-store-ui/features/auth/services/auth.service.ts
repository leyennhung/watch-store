import { http } from '@/lib/http/http-client';
import { tokenStorage } from '@/lib/http/token';

import type {
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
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

  async login(
    payload: LoginRequest,
  ): Promise<LoginResponse> {
    const result = await http.post<LoginResponse>(
      '/auth/login',
      payload,
      { skipAuth: true, skipRefresh: true },
    );

    if (!result.accessToken || !result.refreshToken) {
      throw new Error('Backend không trả về đầy đủ token.');
    }

    // Lưu token
    tokenStorage.setTokens(
      result.accessToken,
      result.refreshToken,
    );

    // Lưu thông tin user, bao gồm roles và permissions
    setAuthUser(result);

    return result;
  },

  logout(): void {
    // Vô hiệu hóa các request thuộc phiên cũ
    authSession.invalidate();
    
    // Xóa thông tin xác thực
    tokenStorage.clear();
    clearAuthUser();
  },

  async verifyEmail(token: string): Promise<string> {
    return http.get<string>(
      `/auth/verify-email?token=${encodeURIComponent(token)}`,
      { skipAuth: true, skipRefresh: true },
    );
  },

  sendPasswordResetOtp(payload: ForgotPasswordRequest) {
    return http.post<PasswordResetMessage>(
      '/auth/forgot-password/send-otp', payload, { skipAuth: true, skipRefresh: true },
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
