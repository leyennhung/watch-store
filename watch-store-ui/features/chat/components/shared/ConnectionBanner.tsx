'use client';

import { RefreshCw, WifiOff } from 'lucide-react';

import type { ChatConnectionStatus } from '@/features/chat/types/chat.type';

/**
 * Trạng thái kết nối realtime. Khi mất kết nối, tin nhắn vẫn gửi được qua REST;
 * tin mới sẽ được đồng bộ lại khi kết nối trở lại.
 */
export default function ConnectionBanner({ status, onRetry }: { status: ChatConnectionStatus; onRetry: () => void }) {
  if (status === 'connected' || status === 'idle' || status === 'connecting') return null;

  const text = status === 'offline'
    ? 'Bạn đang ngoại tuyến. Tin nhắn mới sẽ được đồng bộ khi có mạng.'
    : status === 'unauthorized'
      ? 'Không thể kết nối realtime. Vui lòng tải lại trang hoặc đăng nhập lại.'
      : 'Đang kết nối lại…';

  return (
    <div role="status" className="flex shrink-0 items-center gap-2 border-b border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-800">
      <WifiOff size={13} className="shrink-0" />
      <span className="flex-1">{text}</span>
      {status !== 'reconnecting' && (
        <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 font-semibold hover:underline">
          <RefreshCw size={12} /> Thử lại
        </button>
      )}
    </div>
  );
}
