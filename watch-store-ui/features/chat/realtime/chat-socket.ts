import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';

import { env } from '@/lib/http/env';
import { ApiError } from '@/lib/http/http-client';
import { tokenStorage } from '@/lib/http/token';
import { getTokenExpiryMs } from '@/features/chat/utils/token-expiry';
import type { ChatConnectionStatus } from '@/features/chat/types/chat.type';

type Handler = (body: unknown) => void;

interface Options {
  /**
   * Gọi một API chat qua http-client hiện tại trước mỗi lần CONNECT.
   * Nếu access token đã hết hạn, http-client tự refresh theo cơ chế sẵn có,
   * nhờ đó WebSocket luôn dùng token mới mà không phải sửa luồng xác thực.
   */
  ensureSession: () => Promise<void>;
  onStatusChange: (status: ChatConnectionStatus) => void;
  /** Gọi mỗi khi (re)connect thành công — dùng để đồng bộ lại dữ liệu bị lỡ khi mất kết nối. */
  onConnected: () => void;
}

const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;
const MAX_AUTH_FAILURES = 2;
const UNAUTHORIZED_CODE = 'CHAT_WS_UNAUTHORIZED';

/** URL WebSocket: NEXT_PUBLIC_CHAT_WS_URL hoặc suy ra từ NEXT_PUBLIC_API_BASE_URL (cùng host, đường dẫn /ws). */
export function resolveChatWsUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_CHAT_WS_URL;
  if (explicit) return explicit;
  const api = new URL(env.apiBaseUrl);
  const protocol = api.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${api.host}/ws`;
}

/**
 * Quản lý MỘT kết nối STOMP cho mỗi tab trình duyệt.
 *
 * - Token chỉ được gửi trong header của frame CONNECT (không đặt trong URL).
 * - Kết nối lại với exponential backoff + jitter; dừng khi bị từ chối xác thực liên tiếp
 *   (không reconnect vô hạn khi token không hợp lệ).
 * - Chủ động kết nối lại khi access token hết hạn để server không phải đóng kết nối.
 * - Subscription được đếm theo số component đang dùng và tự đăng ký lại sau khi reconnect.
 */
export class ChatSocket {
  private readonly client: Client;
  private readonly handlers = new Map<string, Set<Handler>>();
  private readonly subscriptions = new Map<string, StompSubscription>();
  private attempts = 0;
  private authFailures = 0;
  private expiryTimer: ReturnType<typeof setTimeout> | null = null;
  private stopped = false;
  private status: ChatConnectionStatus = 'idle';

  constructor(private readonly options: Options) {
    this.client = new Client({
      brokerURL: resolveChatWsUrl(),
      reconnectDelay: BASE_DELAY_MS,
      heartbeatIncoming: 10_000,
      heartbeatOutgoing: 10_000,
      connectionTimeout: 10_000,
      debug: () => {},
      beforeConnect: async () => {
        await this.prepareConnect();
      },
      onConnect: () => {
        this.attempts = 0;
        this.authFailures = 0;
        this.setStatus('connected');
        this.resubscribeAll();
        this.scheduleTokenRefresh();
        this.options.onConnected();
      },
      onStompError: (frame) => {
        const reason = frame.headers.message ?? '';
        if (reason.includes(UNAUTHORIZED_CODE)) {
          this.authFailures += 1;
        }
      },
      onWebSocketClose: () => {
        this.subscriptions.clear();
        this.clearExpiryTimer();
        if (this.stopped) return;
        if (this.authFailures >= MAX_AUTH_FAILURES) {
          this.setStatus('unauthorized');
          void this.client.deactivate();
          return;
        }
        this.attempts += 1;
        // Exponential backoff + jitter, đặt trước khi stompjs lên lịch lần kết nối kế tiếp.
        const exp = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** Math.min(this.attempts, 5));
        this.client.reconnectDelay = Math.round(exp / 2 + Math.random() * (exp / 2));
        this.setStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'reconnecting');
      },
    });
  }

  start(): void {
    this.stopped = false;
    this.setStatus('connecting');
    this.client.activate();
  }

  /** Ngắt kết nối hẳn (đăng xuất, đổi người dùng, unmount provider). */
  async stop(): Promise<void> {
    this.stopped = true;
    this.clearExpiryTimer();
    this.subscriptions.clear();
    await this.client.deactivate();
    this.setStatus('idle');
  }

  /** Thử kết nối lại ngay (khi có mạng trở lại hoặc tab được mở lại). */
  retryNow(): void {
    if (this.stopped || this.client.connected) return;
    this.authFailures = 0;
    this.attempts = 0;
    if (!this.client.active) {
      this.setStatus('connecting');
      this.client.activate();
    }
  }

  getStatus(): ChatConnectionStatus {
    return this.status;
  }

  /**
   * Đăng ký nhận message tại destination. Trả về hàm hủy đăng ký.
   * Nhiều component cùng nghe một destination chỉ tạo một STOMP subscription.
   */
  subscribe(destination: string, handler: Handler): () => void {
    let set = this.handlers.get(destination);
    if (!set) {
      set = new Set();
      this.handlers.set(destination, set);
    }
    set.add(handler);
    if (this.client.connected && !this.subscriptions.has(destination)) {
      this.subscribeDestination(destination);
    }
    return () => {
      const current = this.handlers.get(destination);
      if (!current) return;
      current.delete(handler);
      if (current.size === 0) {
        this.handlers.delete(destination);
        const subscription = this.subscriptions.get(destination);
        this.subscriptions.delete(destination);
        if (subscription && this.client.connected) {
          try {
            subscription.unsubscribe();
          } catch {
            // Kết nối có thể vừa đóng; bỏ qua.
          }
        }
      }
    };
  }

  private async prepareConnect(): Promise<void> {
    if (this.stopped) return;
    try {
      await this.options.ensureSession();
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.source === 'SESSION')) {
        // Phiên đăng nhập không còn hợp lệ: dừng hẳn, không thử lại vô hạn.
        this.authFailures = MAX_AUTH_FAILURES;
      }
    }
    const token = tokenStorage.getAccessToken();
    if (!token) {
      this.authFailures = MAX_AUTH_FAILURES;
    }
    this.client.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
  }

  private subscribeDestination(destination: string): void {
    const subscription = this.client.subscribe(destination, (message: IMessage) => {
      let body: unknown;
      try {
        body = JSON.parse(message.body);
      } catch {
        return;
      }
      this.handlers.get(destination)?.forEach((handler) => {
        try {
          handler(body);
        } catch (error) {
          // Một handler lỗi không được làm hỏng các handler khác hoặc kết nối.
          console.error('[chat] Lỗi xử lý event realtime', error);
        }
      });
    });
    this.subscriptions.set(destination, subscription);
  }

  private resubscribeAll(): void {
    this.subscriptions.clear();
    this.handlers.forEach((_, destination) => this.subscribeDestination(destination));
  }

  /** Khi access token hết hạn: refresh qua http-client rồi kết nối lại với token mới. */
  private scheduleTokenRefresh(): void {
    this.clearExpiryTimer();
    const expiresAt = getTokenExpiryMs(tokenStorage.getAccessToken());
    if (!expiresAt) return;
    const delay = Math.max(expiresAt - Date.now() + 1_000, 5_000);
    this.expiryTimer = setTimeout(() => {
      if (this.stopped) return;
      this.client.forceDisconnect();
    }, Math.min(delay, 2_147_000_000));
  }

  private clearExpiryTimer(): void {
    if (this.expiryTimer) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = null;
    }
  }

  private setStatus(status: ChatConnectionStatus): void {
    if (this.status === status) return;
    this.status = status;
    this.options.onStatusChange(status);
  }
}
