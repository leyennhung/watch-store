import { http } from '@/lib/http/http-client';
import { tokenStorage } from '@/lib/http/token';

import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '@/features/auth/types/auth.type';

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

    tokenStorage.setTokens(
      result.accessToken,
      result.refreshToken,
    );

    return result;
  },

  logout(): void {
    tokenStorage.clear();
  },

  async verifyEmail(token: string): Promise<string> {
    return http.get<string>(
      `/auth/verify-email?token=${encodeURIComponent(token)}`,
      { skipAuth: true, skipRefresh: true },
    );
  },
};