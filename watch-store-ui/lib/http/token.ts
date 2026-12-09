// Quản lý token xác thực qua Cookie để Next.js Server & Edge Middleware có thể đọc trực tiếp
import { getCookie, setCookie, deleteCookie } from './cookies';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

/**
 * Lấy access token từ Cookie.
 * Trả về null nếu đang chạy phía server hoặc chưa đăng nhập.
 */
export function getAuthToken(): string | null {
  return getCookie(ACCESS_TOKEN_KEY);
}

/**
 * Lấy refresh token từ Cookie.
 */
export function getRefreshToken(): string | null {
  return getCookie(REFRESH_TOKEN_KEY);
}

/**
 * Lưu access token và refresh token vào Cookie.
 * - access_token: hạn 15 phút (1/96 ngày)
 * - refresh_token: hạn 7 ngày
 */
export function setTokens(accessToken: string, refreshToken: string): void {
  // 15 phút = 15 / (24 * 60) = 0.010416 ngày
  setCookie(ACCESS_TOKEN_KEY, accessToken, { days: 15 / (24 * 60) });
  // 7 ngày
  setCookie(REFRESH_TOKEN_KEY, refreshToken, { days: 7 });
}

/**
 * Xóa cả hai token khi đăng xuất hoặc phiên hết hạn.
 */
export function clearTokens(): void {
  deleteCookie(ACCESS_TOKEN_KEY);
  deleteCookie(REFRESH_TOKEN_KEY);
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
