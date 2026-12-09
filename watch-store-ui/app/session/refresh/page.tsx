'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function RefreshSessionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    let active = true;

    async function refreshSession() {
      const next = searchParams.get('next') ?? '/';

      // Chỉ cho phép quay lại đường dẫn nội bộ.
      const safeNext =
        next.startsWith('/') && !next.startsWith('//')
          ? next
          : '/';

      try {
        const response = await fetch('/api/auth/refresh', {
          method: 'POST',
          cache: 'no-store',
        });

        if (!active) return;

        if (!response.ok) {
          router.replace('/login?expired=true');
          return;
        }

        // Điều hướng mới để server nhận cookie vừa cập nhật.
        window.location.replace(safeNext);
      } catch {
        if (active) {
          router.replace('/login?expired=true');
        }
      }
    }

    void refreshSession();

    return () => {
      active = false;
    };
  }, [router, searchParams]);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-stone-500">
        Đang khôi phục phiên đăng nhập...
      </p>
    </main>
  );
}