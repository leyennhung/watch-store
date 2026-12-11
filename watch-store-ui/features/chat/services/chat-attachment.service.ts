import { ApiError, buildApiUrl, http } from '@/lib/http/http-client';
import { tokenStorage } from '@/lib/http/token';
import type { ChatAttachment, ChatContext } from '@/features/chat/types/chat.type';

export interface AttachmentAccess {
  attachmentId: number;
  url: string;
  expiresAt: string;
}

function base(context: ChatContext): string {
  return context === 'customer' ? '/chat' : '/mgmt/chat';
}

interface UploadOptions {
  context: ChatContext;
  conversationId: number;
  file: File;
  onProgress: (percent: number) => void;
  signal: AbortSignal;
  /**
   * Gọi một API qua http-client hiện có để kích hoạt cơ chế refresh token sẵn có khi gặp 401.
   * Upload dùng XHR (để có tiến trình thực tế) nên không đi qua http-client.
   */
  refreshSession: () => Promise<unknown>;
}

function sendOnce(options: UploadOptions, token: string | null): Promise<{ status: number; body: unknown }> {
  const { context, conversationId, file, onProgress, signal } = options;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const url = buildApiUrl(`${base(context)}/conversations/${conversationId}/attachments?fileName=${encodeURIComponent(file.name)}`);
    xhr.open('POST', url);
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.setRequestHeader('Content-Type', file.type);
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      let body: unknown;
      try {
        body = xhr.responseText ? JSON.parse(xhr.responseText) : undefined;
      } catch {
        body = undefined;
      }
      resolve({ status: xhr.status, body });
    };
    xhr.onerror = () => reject(new ApiError('Không thể kết nối đến máy chủ.', 0, undefined, undefined, 'NETWORK'));
    xhr.onabort = () => reject(new DOMException('Đã hủy tải lên', 'AbortError'));
    if (signal.aborted) {
      reject(new DOMException('Đã hủy tải lên', 'AbortError'));
      return;
    }
    signal.addEventListener('abort', () => xhr.abort(), { once: true });
    xhr.send(file);
  });
}

function toResult(status: number, body: unknown): ChatAttachment {
  const envelope = body as { code?: number; message?: string; data?: unknown } | undefined;
  if (status < 200 || status >= 300) {
    throw new ApiError(envelope?.message ?? `Tải lên thất bại: HTTP ${status}`, status, envelope?.code, envelope?.data, 'HTTP');
  }
  return (envelope && 'data' in envelope ? envelope.data : body) as ChatAttachment;
}

export const chatAttachmentService = {
  /**
   * Upload một tệp (thân request là nội dung tệp). Có tiến trình thực tế và có thể hủy.
   * Gặp 401 (token hết hạn): refresh qua http-client rồi thử lại đúng một lần.
   */
  async upload(options: UploadOptions): Promise<ChatAttachment> {
    let response = await sendOnce(options, tokenStorage.getAccessToken());
    if (response.status === 401) {
      await options.refreshSession();
      options.onProgress(0);
      response = await sendOnce(options, tokenStorage.getAccessToken());
    }
    return toResult(response.status, response.body);
  },

  /** Hủy tệp đã upload nhưng chưa gửi (backend xóa trên Cloudinary). */
  cancel(context: ChatContext, attachmentId: number): Promise<void> {
    return http.delete<void>(`${base(context)}/attachments/${attachmentId}`);
  },

  /** URL xem có thời hạn; backend kiểm tra quyền xem hội thoại tại thời điểm gọi. */
  getAccessUrls(context: ChatContext, conversationId: number, attachmentIds: number[]): Promise<AttachmentAccess[]> {
    return http.post<AttachmentAccess[]>(`${base(context)}/conversations/${conversationId}/attachments/access-urls`, { attachmentIds });
  },
};
