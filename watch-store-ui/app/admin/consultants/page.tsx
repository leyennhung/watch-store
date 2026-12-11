'use client';

import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import SupportInbox from '@/features/chat/components/admin/SupportInbox';
import { CHAT_FEATURE_ENABLED } from '@/features/chat/realtime/ChatRealtimeProvider';

/** Trang quản lý chat hỗ trợ khách hàng (STAFF có CUSTOMER_SUPPORT / CUSTOMER_SUPPORT_MANAGE và ADMIN). */
export default function ConsultantsPage() {
  const { userId, isLoading } = useAuthUser();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="h-20 animate-pulse rounded-xl bg-white" />
        <div className="h-[60vh] animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  if (!CHAT_FEATURE_ENABLED) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
        Chức năng trò chuyện đang tạm tắt.
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
        Vui lòng đăng nhập để truy cập trang trò chuyện.
      </div>
    );
  }

  return <SupportInbox key={userId} userId={userId} />;
}
