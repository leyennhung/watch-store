// Quản lý token xác thực qua Cookie.
// - access_token: JS đọc được để gắn header Bearer (sống 30 phút).
// - refresh_token: HttpOnly, chỉ các route /api/auth/* của Next.js đọc/ghi/xóa được.
import { getCookie, deleteCookie } from './cookies';

const ACCESS_TOKEN_KEY = 'access_token';

export const ACCESS_TOKEN_MAX_AGE_SECONDS = 30 * 60;
export const REFRESH_TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

/**
 * Lấy access token từ Cookie.
 * Trả về null nếu đang chạy phía server hoặc chưa đăng nhập.
 */
export function getAuthToken(): string | null {
  return getCookie(ACCESS_TOKEN_KEY);
}

/**
 * Xóa access token phía client.
 * refresh_token là HttpOnly nên chỉ route /api/auth/logout xóa được.
 */
export function clearTokens(): void {
  deleteCookie(ACCESS_TOKEN_KEY);
}

export const tokenStorage = {
  getAccessToken: getAuthToken,
  clear: clearTokens,
};
