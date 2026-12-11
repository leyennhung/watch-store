export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone: string;
}

export interface RegisterResponse {
  userId: string;
  email: string;
  fullName: string;
  status: 'PENDING_VERIFICATION' | string;
  message: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
}

/** Dữ liệu user trả về từ /api/auth/login (token nằm trong Cookie, không trả về JS) */
export type LoginUser = Omit<LoginResponse, 'accessToken' | 'refreshToken' | 'tokenType'>;

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyPasswordResetOtpRequest extends ForgotPasswordRequest {
  otpCode: string;
}

export interface ResetPasswordRequest {
  resetToken: string;
  newPassword: string;
}

export interface PasswordResetMessage {
  message: string;
}

export interface VerifyPasswordResetOtpResponse extends PasswordResetMessage {
  resetToken: string;
}
