import { ApiError } from '@/lib/http/http-client';
import { getErrorMessage } from '@/lib/http/http-error';

/** Mã lỗi chat nằm trong data.errorCode của phản hồi lỗi (chỉ có ở API chat). */
export function getChatErrorCode(error: unknown): string | undefined {
  if (error instanceof ApiError && error.data && typeof error.data === 'object' && 'errorCode' in error.data) {
    const code = (error.data as { errorCode?: unknown }).errorCode;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

export function getChatErrorData<T extends object>(error: unknown): Partial<T> | undefined {
  if (error instanceof ApiError && error.data && typeof error.data === 'object') {
    return error.data as Partial<T>;
  }
  return undefined;
}

/** Lỗi do mạng/máy chủ tạm thời (có thể gửi lại), khác với lỗi nghiệp vụ 4xx. */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof ApiError) {
    return (
      error.source === 'NETWORK'
      || error.status === 0
      || error.status >= 500
      || (error.status === 409 && getChatErrorCode(error) === 'CHAT_CONCURRENT_UPDATE')
    );
  }
  return true;
}

export function getChatErrorMessage(error: unknown): string {
  return getErrorMessage(error);
}
