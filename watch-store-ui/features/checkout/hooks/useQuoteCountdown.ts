
'use client';

import { useCallback, useSyncExternalStore } from 'react';

// Snapshot mặc định khi render trên Server.
const getServerSnapshot = () => 0;

export function useQuoteCountdown(expiresAt?: string | null): number {
  const expiresTime = expiresAt ? Date.parse(expiresAt) : NaN;
  const isValid = Number.isFinite(expiresTime);

  // Đăng ký cập nhật bộ đếm khi có báo giá hợp lệ.
  const subscribe = useCallback((callback: () => void) => {
    if (!isValid || expiresTime <= Date.now()) return () => {};

    const interval = window.setInterval(() => {
      callback();

      // Dừng bộ đếm khi báo giá hết hạn.
      if (Date.now() >= expiresTime) {
        window.clearInterval(interval);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [expiresTime, isValid]);

  // Tính trực tiếp số giây còn lại.
  const getSnapshot = useCallback(() => {
    if (!isValid) return 0;

    return Math.max(0, Math.ceil((expiresTime - Date.now()) / 1000));
  }, [expiresTime, isValid]);

  return useSyncExternalStore(
    subscribe, getSnapshot, getServerSnapshot,
  );
}
