import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { tokenStorage } from '@/lib/http/token';

type MessageCallback = (message: any) => void;

class WebSocketService {
  private client: Client | null = null;
  private isConnecting = false;
  private subscriptions: Map<string, StompSubscription> = new Map();
  private pendingSubscriptions: Map<string, MessageCallback[]> = new Map();
  private statusListeners: Set<(connected: boolean) => void> = new Set();

  /**
   * Khởi tạo kết nối STOMP qua SockJS
   */
  public connect(): void {
    if (typeof window === 'undefined') return;
    if (this.client?.connected || this.isConnecting) return;

    const token = tokenStorage.getAccessToken();
    if (!token) {
      console.warn('Không thể kết nối WebSocket: Chưa có Access Token');
      return;
    }

    this.isConnecting = true;

    const wsUrl =
      process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:8080/api/v1/ws';

    this.client = new Client({
      webSocketFactory: () => new SockJS(wsUrl) as any,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      debug: (msg: string) => {
        if (process.env.NODE_ENV === 'development') {
          // console.debug('[STOMP]:', msg);
        }
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        this.isConnecting = false;
        console.log('Đã kết nối STOMP WebSocket thành công');
        this.notifyStatus(true);
        this.resubscribePending();
      },
      onStompError: (frame) => {
        this.isConnecting = false;
        console.error('Lỗi STOMP Broker:', frame.headers['message'], frame.body);
        this.notifyStatus(false);
      },
      onWebSocketClose: () => {
        this.isConnecting = false;
        this.notifyStatus(false);
      },
    });

    this.client.activate();
  }

  /**
   * Đăng ký nhận tin nhắn từ một destination (topic / queue)
   */
  public subscribe(destination: string, callback: MessageCallback): () => void {
    if (!this.pendingSubscriptions.has(destination)) {
      this.pendingSubscriptions.set(destination, []);
    }
    this.pendingSubscriptions.get(destination)!.push(callback);

    if (this.client?.connected && !this.subscriptions.has(destination)) {
      this.doSubscribe(destination);
    } else if (!this.client?.connected && !this.isConnecting) {
      this.connect();
    }

    // Trả về hàm hủy đăng ký
    return () => {
      this.unsubscribe(destination, callback);
    };
  }

  private doSubscribe(destination: string): void {
    if (!this.client?.connected) return;

    try {
      const sub = this.client.subscribe(destination, (msg: IMessage) => {
        try {
          const payload = JSON.parse(msg.body);
          const callbacks = this.pendingSubscriptions.get(destination) || [];
          callbacks.forEach((cb) => cb(payload));
        } catch {
          const callbacks = this.pendingSubscriptions.get(destination) || [];
          callbacks.forEach((cb) => cb(msg.body));
        }
      });
      this.subscriptions.set(destination, sub);
    } catch (err) {
      console.error(`Lỗi subscribe ${destination}:`, err);
    }
  }

  private resubscribePending(): void {
    this.subscriptions.clear();
    for (const destination of this.pendingSubscriptions.keys()) {
      this.doSubscribe(destination);
    }
  }

  public unsubscribe(destination: string, callback?: MessageCallback): void {
    if (callback) {
      const callbacks = this.pendingSubscriptions.get(destination) || [];
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
      if (callbacks.length > 0) {
        return; // Vẫn còn callback khác dùng chung topic này
      }
    }

    this.pendingSubscriptions.delete(destination);
    const sub = this.subscriptions.get(destination);
    if (sub) {
      sub.unsubscribe();
      this.subscriptions.delete(destination);
    }
  }

  /**
   * Gửi tin nhắn lên STOMP destination
   */
  public send(destination: string, payload: any): void {
    if (!this.client?.connected) {
      console.warn('Chưa kết nối STOMP. Thử kết nối lại...');
      this.connect();
      return;
    }

    this.client.publish({
      destination,
      body: JSON.stringify(payload),
    });
  }

  /**
   * Ngắt kết nối khi logout hoặc rời ứng dụng
   */
  public disconnect(): void {
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
    this.isConnecting = false;
    this.subscriptions.clear();
    this.pendingSubscriptions.clear();
    this.notifyStatus(false);
  }

  public isConnected(): boolean {
    return !!this.client?.connected;
  }

  public onStatusChange(callback: (connected: boolean) => void): () => void {
    this.statusListeners.add(callback);
    callback(this.isConnected());
    return () => {
      this.statusListeners.delete(callback);
    };
  }

  private notifyStatus(connected: boolean): void {
    this.statusListeners.forEach((cb) => cb(connected));
  }
}

export const wsService = new WebSocketService();
