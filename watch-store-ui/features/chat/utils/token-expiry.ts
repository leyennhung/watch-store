/**
 * Đọc thời điểm hết hạn (exp) của access token để chủ động kết nối lại WebSocket.
 * CHỈ đọc payload, KHÔNG xác minh chữ ký (việc xác minh luôn do backend thực hiện).
 */
export function getTokenExpiryMs(token: string | null): number | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const json = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(parts[1].length / 4) * 4, '='));
    const payload = JSON.parse(json) as { exp?: unknown };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}
