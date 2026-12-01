//Xử lý GET, POST, PUT, PATCH, DELETE
// Gửi request, gắn token, xử lý response
import { env } from '@/lib/http/env';
import { tokenStorage } from '@/lib/http/token';
import { clearAuthUser } from '@/lib/auth/user-storage';
import { authSession } from '@/lib/auth/auth-session';

export const API_BASE_URL = env.apiBaseUrl;

export function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  skipAuth?: boolean;
  skipRefresh?: boolean;
};

type ApiEnvelope<T> = {
  code: number;
  message: string;
  data?: T;
};

type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
};

export type ApiErrorSource = 'HTTP' | 'NETWORK' | 'SESSION' | 'RESPONSE' | 'UNKNOWN';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: number,
    public readonly data?: unknown,
    public readonly source: ApiErrorSource = 'UNKNOWN',
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function redirectToLogin(): void {
  if (!isBrowser()) return;
  if (window.location.pathname !== '/login') {
    window.location.href = '/login?expired=true';
  }
}

function expireSession(sessionVersion: number): void {
  // Không được xóa Token của một phiên đăng nhập mới
  if (!authSession.isCurrent(sessionVersion)) {
    return;
  }
  authSession.invalidate();
  tokenStorage.clear();
  clearAuthUser();
  redirectToLogin();
}

function assertCurrentSession(sessionVersion: number): void {
  if (!authSession.isCurrent(sessionVersion)) {
    throw new ApiError(
      'Phiên đăng nhập không còn hợp lệ.',
      401, undefined, undefined, 'SESSION',
    );
  }
}

function isFormData(body: unknown): body is FormData {
  return typeof FormData !== 'undefined' && body instanceof FormData;
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const raw = await response.text();
  if (!raw) return undefined;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json') || contentType.includes('+json')) {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      throw new ApiError(
        'Response JSON không hợp lệ.',
        response.status, undefined, undefined, 'RESPONSE',
      );
    }
  }
  return raw;
}

function getEnvelope<T>(body: unknown): ApiEnvelope<T> | null {
  if ( typeof body !== 'object' || body === null || !('code' in body) || !('message' in body)) {
    return null;
  }
  const candidate = body as Record<string, unknown>;
  if ( typeof candidate.code !== 'number' || typeof candidate.message !== 'string') {
    return null;
  }

  return candidate as ApiEnvelope<T>;
}

/**
 * Phân tích response từ backend.
 *
 * - HTTP 2xx: xử lý dữ liệu thành công.
 * - HTTP không thành công: ném ApiError.
 * - ApiResponse: chỉ trả về trường data.
 * - JSON hoặc text thông thường: trả về nguyên body.
 */
async function parseResponse<T>(response: Response): Promise<T> {
  const body = await readBody(response);
  const envelope = getEnvelope<unknown>(body);
  // Backend trả về HTTP Error.
  if (!response.ok) {
    throw new ApiError(
      envelope?.message ?? `Yêu cầu thất bại: HTTP ${response.status}`,
      response.status,
      envelope?.code,
      envelope?.data,
      'HTTP',
    );
  }
  // Response không có nội dung.
  if (response.status === 204 || body === undefined) {
    return undefined as T;
  }
  // Response sử dụng cấu trúc ApiResponse.
  if (envelope) {
    if (envelope.code < 200 || envelope.code >= 300) {
      throw new ApiError(
        envelope.message || 'API trả về lỗi.',
        response.status,
        envelope.code,
        envelope.data,
        'HTTP',
      );
    }
    return envelope.data as T;
  }
  return body as T;
}

/**
 * Chỉ tạo một refresh request tại một thời điểm.
 * Những request khác đang nhận 401 sẽ dùng chung kết quả.
 */
// let refreshPromise: Promise<boolean> | null = null;

// async function performRefresh(): Promise<boolean> {
//   const refreshToken = tokenStorage.getRefreshToken();
//   if (!refreshToken) return false;
//   try {
//     const response = await fetch(buildApiUrl('/auth/refresh'), {
//       method: 'POST',
//       headers: {
//         Accept: 'application/json',
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({ refreshToken }),
//     });
//     if (!response.ok) return false;
//     const body = await readBody(response);

//     // Controller Spring Boot của bạn có thể trả LoginResponse trực tiếp,
//     // trong khi API khác có thể trả { code, message, data }.
//     const envelope = getEnvelope<RefreshResponse>(body);
//         if (envelope && (envelope.code < 200 || envelope.code >= 300)) {
//           return false;
//         }
//     const result = envelope ? envelope.data : body as RefreshResponse;

//     if (!result || typeof result.accessToken !== 'string' || typeof result.refreshToken !== 'string') {
//       return false;
//     }
//     tokenStorage.setTokens(result.accessToken, result.refreshToken);
//     return true;
//   } catch {
//     return false;
//   }
// }

// function refreshAccessToken(): Promise<boolean> {
//   if (!refreshPromise) {
//     refreshPromise = performRefresh().finally(() => {
//       refreshPromise = null;
//     });
//   }

//   return refreshPromise;
// }
type RefreshTask = {
  sessionVersion: number;
  promise: Promise<boolean>;
};

let refreshTask: RefreshTask | null = null;

async function performRefresh(
  sessionVersion: number,
): Promise<boolean> {
  if (!authSession.isCurrent(sessionVersion)) {
    return false;
  }

  const refreshToken = tokenStorage.getRefreshToken();

  if (!refreshToken) return false;

  try {
    const response = await fetch(
      buildApiUrl('/auth/refresh'),
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      },
    );

    if (!response.ok) return false;

    const body = await readBody(response);

    const envelope = getEnvelope<RefreshResponse>(body);

    if (
      envelope &&
      (envelope.code < 200 || envelope.code >= 300)
    ) {
      return false;
    }

    const result = envelope
      ? envelope.data
      : (body as RefreshResponse);

    if (
      !result ||
      typeof result.accessToken !== 'string' ||
      typeof result.refreshToken !== 'string' ||
      !result.accessToken ||
      !result.refreshToken
    ) {
      return false;
    }

    // Kiểm tra phiên trước khi lưu Token mới
    if (!authSession.isCurrent(sessionVersion)) {
      return false;
    }

    // Đảm bảo Refresh Token chưa bị thay thế
    if (tokenStorage.getRefreshToken() !== refreshToken) {
      return false;
    }

    tokenStorage.setTokens(
      result.accessToken,
      result.refreshToken,
    );

    return true;
  } catch {
    return false;
  }
}

function refreshAccessToken(
  sessionVersion: number,
): Promise<boolean> {
  if (!authSession.isCurrent(sessionVersion)) {
    return Promise.resolve(false);
  }

  // Chỉ dùng chung refresh request trong cùng phiên
  if (refreshTask?.sessionVersion === sessionVersion) {
    return refreshTask.promise;
  }

  const promise = performRefresh(sessionVersion)
    .finally(() => {
      // Không xóa refresh task của phiên mới
      if (refreshTask?.promise === promise) {
        refreshTask = null;
      }
    });

  refreshTask = {
    sessionVersion,
    promise,
  };

  return promise;
}
// async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
//   const {
//     body,
//     skipAuth = false,
//     skipRefresh = false,
//     headers: customHeaders,
//     ...rest
//   } = options;

//   const headers = new Headers(customHeaders);
//   headers.set('Accept', 'application/json');
//   if (body !== undefined && !isFormData(body)) {
//     headers.set('Content-Type', 'application/json');
//   }
//   if (!skipAuth) {
//     const accessToken = tokenStorage.getAccessToken();
//     if (accessToken) {
//       headers.set('Authorization', `Bearer ${accessToken}`);
//     }
//   }
//   const init: RequestInit = { ...rest, headers,};
//   if (body !== undefined) {init.body = isFormData(body) ? body : JSON.stringify(body);}
//   let response: Response;
//   try {
//     response = await fetch(buildApiUrl(path), init);
//   } catch {
//     throw new ApiError('Không thể kết nối đến máy chủ. Hãy kiểm tra backend và CORS.', 0);
//   }

//   if (response.status === 401 && !skipAuth && !skipRefresh && isBrowser()) {
//     const refreshed = await refreshAccessToken();
//     if (!refreshed) {
//       tokenStorage.clear();
//       redirectToLogin();

//       throw new ApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
//     }

//     // Gửi lại request với access token mới.
//     const retryHeaders = new Headers(headers);
//     const newToken = tokenStorage.getAccessToken();
//     if (newToken) {
//       retryHeaders.set('Authorization', `Bearer ${newToken}`);
//     }
//     try {
//       response = await fetch(buildApiUrl(path), {
//         ...init,
//         headers: retryHeaders,
//       });
//     } catch {
//       throw new ApiError('Không thể kết nối đến máy chủ.', 0);
//     }

//     // Không thử refresh lần thứ hai trong cùng request.
//     if (response.status === 401) {
//       tokenStorage.clear();
//       redirectToLogin();

//       throw new ApiError(
//         'Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.',
//         401,
//       );
//     }
//   }
//   return parseResponse<T>(response);
// }
async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    body, skipAuth = false, skipRefresh = false,
    headers: customHeaders, ...rest
  } = options;

  const sessionVersion = authSession.getVersion();
  const trackSession = !skipAuth && isBrowser();

  if (trackSession) assertCurrentSession(sessionVersion);

  // 1. Chuẩn bị header và Access Token.
  const headers = new Headers(customHeaders);
  headers.set('Accept', 'application/json');

  if (body !== undefined && !isFormData(body)) {
    headers.set('Content-Type', 'application/json');
  }

  const accessToken = !skipAuth ? tokenStorage.getAccessToken() : null;

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const init: RequestInit = { ...rest, headers };

  if (body !== undefined) {
    init.body = isFormData(body) ? body : JSON.stringify(body);
  }

  // 2. Gửi request và chuẩn hóa lỗi kết nối.
  const execute = async (requestInit: RequestInit): Promise<Response> => {
    try {
      return await fetch(buildApiUrl(path), requestInit);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw error;
      }

      throw new ApiError(
        'Không thể kết nối đến máy chủ. Hãy kiểm tra backend và CORS.',
        0, undefined, undefined, 'NETWORK',
      );
    }
  };

  let response = await execute(init);

  if (trackSession) assertCurrentSession(sessionVersion);

  // 3. Refresh Access Token khi nhận HTTP 401.
  if (response.status === 401 && !skipAuth && !skipRefresh && isBrowser()) {
    const currentToken = tokenStorage.getAccessToken();

    const tokenAlreadyRefreshed =
      Boolean(currentToken) && currentToken !== accessToken;

    const refreshed =
      tokenAlreadyRefreshed || await refreshAccessToken(sessionVersion);

    assertCurrentSession(sessionVersion);

    if (!refreshed) {
      expireSession(sessionVersion);

      throw new ApiError(
        'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        401, undefined, undefined, 'SESSION',
      );
    }

    const newToken = tokenStorage.getAccessToken();

    if (!newToken) {
      expireSession(sessionVersion);

      throw new ApiError(
        'Không tìm thấy Access Token hợp lệ.',
        401, undefined, undefined, 'SESSION',
      );
    }

    // 4. Gửi lại request với Token mới, giữ nguyên custom headers.
    const retryHeaders = new Headers(headers);
    retryHeaders.set('Authorization', `Bearer ${newToken}`);

    response = await execute({ ...init, headers: retryHeaders });

    assertCurrentSession(sessionVersion);

    if (response.status === 401) {
      expireSession(sessionVersion);

      throw new ApiError(
        'Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.',
        401, undefined, undefined, 'SESSION',
      );
    }
  }

  // 5. Đọc dữ liệu và kiểm tra lại phiên đăng nhập.
  const data = await parseResponse<T>(response);

  if (trackSession) assertCurrentSession(sessionVersion);

  return data;
}

export const http = {
  get<T>(path: string, options?: Omit<RequestOptions, 'body'>): Promise<T> {
    return request<T>(path, { ...options, method: 'GET' });
  },

  post<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>): Promise<T> {
    return request<T>(path, { ...options, method: 'POST', body });
  },

  put<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>): Promise<T> {
    return request<T>(path, { ...options, method: 'PUT', body });
  },

  patch<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>): Promise<T> {
    return request<T>(path, { ...options, method: 'PATCH', body });
  },

  delete<T>(path: string, options?: Omit<RequestOptions, 'body'>): Promise<T> {
    return request<T>(path, { ...options, method: 'DELETE' });
  },
};
