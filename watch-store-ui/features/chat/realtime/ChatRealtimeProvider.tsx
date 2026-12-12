'use client';

import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { chatKeys } from '@/features/chat/hooks/chat.keys';
import { chatService } from '@/features/chat/services/chat.service';
import { ChatSocket } from '@/features/chat/realtime/chat-socket';
import { applyCustomerEvent, applySupportEvent } from '@/features/chat/realtime/chat-cache-sync';
import type { ChatConnectionStatus, ChatEventEnvelope } from '@/features/chat/types/chat.type';

export const USER_EVENTS_DESTINATION = '/user/queue/chat.events';
export const SUPPORT_QUEUE_TOPIC = '/topic/chat.queue';
export const SUPPORT_MONITOR_TOPIC = '/topic/chat.monitor';

interface ChatRealtimeValue {
  enabled: boolean;
  userId: string | null;
  isCustomer: boolean;
  canSupport: boolean;
  isSupervisor: boolean;
  status: ChatConnectionStatus;
  /** Tăng mỗi lần (re)connect thành công; các hook dùng để đồng bộ lại dữ liệu bị lỡ. */
  connectionEpoch: number;
  socket: ChatSocket | null;
  retry: () => void;
}

const ChatRealtimeContext = createContext<ChatRealtimeValue | null>(null);

export const CHAT_FEATURE_ENABLED = process.env.NEXT_PUBLIC_CHAT_ENABLED !== 'false';

/**
 * Quản lý vòng đời kết nối realtime theo phiên đăng nhập:
 * - Chỉ tạo MỘT kết nối mỗi tab, khi người dùng là khách hàng hoặc có quyền hỗ trợ.
 * - Đổi người dùng / đăng xuất: ngắt kết nối cũ (cleanup của effect).
 * - Event cá nhân (/user/queue/chat.events) được áp dụng trực tiếp vào cache TanStack Query.
 */
export function ChatRealtimeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { userId, isCustomer, isAdmin, permissions } = useAuthUser();

  const canSupport = isAdmin
    || permissions.includes('CUSTOMER_SUPPORT')
    || permissions.includes('CUSTOMER_SUPPORT_MANAGE');
  const isSupervisor = isAdmin || permissions.includes('CUSTOMER_SUPPORT_MANAGE');
  const enabled = CHAT_FEATURE_ENABLED && !!userId && (isCustomer || canSupport);

  const [status, setStatus] = useState<ChatConnectionStatus>('idle');
  const [connectionEpoch, setConnectionEpoch] = useState(0);
  const [socket, setSocket] = useState<ChatSocket | null>(null);

  const handleUserEvent = useEffectEvent((body: unknown) => {
    if (!userId || !body || typeof body !== 'object') return;
    const event = body as ChatEventEnvelope;
    const data = event.data as { conversation?: { customer?: unknown }; accessRevoked?: boolean } | undefined;
    // Định tuyến theo loại tài khoản đang xem. Chỉ khi một tài khoản vừa là khách vừa có quyền hỗ trợ mới cần
    // dựa vào nội dung event. Không dựa vào việc có field "customer": event thu hồi quyền (sau khi chuyển giao)
    // chỉ mang bản rút gọn, trước đây bị chuyển nhầm sang xử lý của khách nên giao diện staff cũ không cập nhật.
    const supportView = canSupport && (!isCustomer || data?.accessRevoked === true || data?.conversation?.customer !== undefined);
    if (supportView) {
      applySupportEvent(queryClient, { userId, isSupervisor }, event);
    } else if (!supportView && isCustomer) {
      applyCustomerEvent(queryClient, userId, event);
    }
  });

  const ensureSession = useEffectEvent(async () => {
    if (!userId) return;
    // Gọi một API chat qua http-client: nếu token hết hạn, http-client tự refresh trước khi CONNECT.
    if (isCustomer) {
      const unread = await chatService.getCustomerUnreadCount();
      queryClient.setQueryData(chatKeys.customerUnread(userId), unread);
    } else {
      const stats = await chatService.getStats();
      queryClient.setQueryData(chatKeys.supportStats(userId), stats);
    }
  });

  useEffect(() => {
    if (!enabled || !userId) return;

    const instance = new ChatSocket({
      ensureSession: () => ensureSession(),
      onStatusChange: (next) => setStatus(next),
      onConnected: () => setConnectionEpoch((epoch) => epoch + 1),
    });
    const unsubscribe = instance.subscribe(USER_EVENTS_DESTINATION, (body) => handleUserEvent(body));
    instance.start();
    queueMicrotask(() => setSocket(instance));

    const retry = () => instance.retryNow();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') instance.retryNow();
    };
    window.addEventListener('online', retry);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('online', retry);
      document.removeEventListener('visibilitychange', onVisibility);
      unsubscribe();
      void instance.stop();
      queueMicrotask(() => {
        setSocket((current) => (current === instance ? null : current));
        setStatus('idle');
      });
    };
  }, [enabled, userId]);

  const value: ChatRealtimeValue = {
    enabled,
    userId,
    isCustomer,
    canSupport,
    isSupervisor,
    status: enabled ? status : 'idle',
    connectionEpoch,
    socket,
    retry: () => socket?.retryNow(),
  };

  return <ChatRealtimeContext.Provider value={value}>{children}</ChatRealtimeContext.Provider>;
}

export function useChatRealtime(): ChatRealtimeValue {
  const value = useContext(ChatRealtimeContext);
  if (!value) {
    throw new Error('useChatRealtime phải được dùng bên trong ChatRealtimeProvider');
  }
  return value;
}

/**
 * Đăng ký nhận event tại một destination trong vòng đời component.
 * Tự hủy đăng ký khi unmount hoặc khi destination thay đổi; handler luôn dùng state mới nhất.
 */
export function useChatSubscription(destination: string | null, handler: (event: ChatEventEnvelope) => void): void {
  const { socket } = useChatRealtime();
  const onEvent = useEffectEvent((body: unknown) => {
    if (body && typeof body === 'object') handler(body as ChatEventEnvelope);
  });

  useEffect(() => {
    if (!socket || !destination) return;
    return socket.subscribe(destination, (body) => onEvent(body));
  }, [socket, destination]);
}
