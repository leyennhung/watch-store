// Đọc token trong môi trường cho phép
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

/**
 * Lấy access token từ sessionStorage.
 * Trả về null nếu đang chạy phía server hoặc chưa đăng nhập.
 */
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

/**
 * Lấy refresh token từ sessionStorage.
 */
export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(REFRESH_TOKEN_KEY);
}

/**
 * Lưu access token và refresh token sau khi đăng nhập
 * hoặc refresh token thành công.
 */
export function setTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

/**
 * Xóa cả hai token khi đăng xuất hoặc phiên hết hạn.
 */
export function clearTokens(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}

/**
 * Gom các hàm quản lý token thành một object.
 */
export const tokenStorage = {
  getAccessToken: getAuthToken,
  getRefreshToken,
  setTokens,
  clear: clearTokens,
};