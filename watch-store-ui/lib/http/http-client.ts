//Xử lý GET, POST, PUT, PATCH, DELETE

import { env } from '@/lib/env';
import { tokenStorage } from '@/lib/http/token';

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
  code?: number;
  message?: string;
  data?: T;
};

type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: number,
    public readonly data?: unknown,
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

function isFormData(body: unknown): body is FormData {
  return typeof FormData !== 'undefined' && body instanceof FormData;
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;

  const raw = await response.text();

  if (!raw) return undefined;

  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      throw new ApiError('Response JSON không hợp lệ.', response.status);
    }
  }

  return raw;
}

function getEnvelope<T>(body: unknown): ApiEnvelope<T> | null {
  if (
    body !== null &&
    typeof body === 'object' &&
    'data' in body
  ) {
    return body as ApiEnvelope<T>;
  }

  return null;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await readBody(response);

  if (!response.ok) {
    const errorBody = body as ApiEnvelope<unknown> | undefined;

    throw new ApiError(
      typeof errorBody?.message === 'string'
        ? errorBody.message
        : `Yêu cầu thất bại: HTTP ${response.status}`,
      response.status,
      typeof errorBody?.code === 'number'
        ? errorBody.code
        : undefined,
      errorBody?.data,
    );
  }

  if (response.status === 204 || body === undefined) {
    return undefined as T;
  }

  const envelope = getEnvelope<T>(body);

  if (envelope) {
    const code = envelope.code;

    // Hỗ trợ mã thành công hiện tại của backend: 200, 201.
    // Giữ 1000 nếu một API cũ vẫn dùng mã này.
    if (
      typeof code === 'number' &&
      ![200, 201, 1000].includes(code) &&
      (code < 200 || code >= 300)
    ) {
      throw new ApiError(
        envelope.message || 'API trả về lỗi.',
        response.status,
        code,
        envelope.data,
      );
    }

    return envelope.data as T;
  }

  // Hỗ trợ API trả JSON hoặc text trực tiếp, không bọc data.
  return body as T;
}

/**
 * Chỉ tạo một refresh request tại một thời điểm.
 * Những request khác đang nhận 401 sẽ dùng chung kết quả.
 */
let refreshPromise: Promise<boolean> | null = null;

async function performRefresh(): Promise<boolean> {
  const refreshToken = tokenStorage.getRefreshToken();

  if (!refreshToken) return false;

  try {
    const response = await fetch(buildApiUrl('/auth/refresh'), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) return false;

    const body = await readBody(response);

    // Controller Spring Boot của bạn có thể trả LoginResponse trực tiếp,
    // trong khi API khác có thể trả { code, message, data }.
    const envelope = getEnvelope<RefreshResponse>(body);
    const result = envelope ? envelope.data : body as RefreshResponse;

    if (
      !result ||
      typeof result.accessToken !== 'string' ||
      typeof result.refreshToken !== 'string'
    ) {
      return false;
    }

    tokenStorage.setTokens(result.accessToken, result.refreshToken);
    return true;
  } catch {
    return false;
  }
}

function refreshAccessToken(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    body,
    skipAuth = false,
    skipRefresh = false,
    headers: customHeaders,
    ...rest
  } = options;

  const headers = new Headers(customHeaders);
  headers.set('Accept', 'application/json');

  if (body !== undefined && !isFormData(body)) {
    headers.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const accessToken = tokenStorage.getAccessToken();

    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }
  }

  const init: RequestInit = {
    ...rest,
    headers,
  };

  if (body !== undefined) {
    init.body = isFormData(body) ? body : JSON.stringify(body);
  }

  let response: Response;

  try {
    response = await fetch(buildApiUrl(path), init);
  } catch {
    throw new ApiError(
      'Không thể kết nối đến máy chủ. Hãy kiểm tra backend và CORS.',
      0,
    );
  }

  if (
    response.status === 401 &&
    !skipAuth &&
    !skipRefresh &&
    isBrowser()
  ) {
    const refreshed = await refreshAccessToken();

    if (!refreshed) {
      tokenStorage.clear();
      redirectToLogin();

      throw new ApiError(
        'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        401,
      );
    }

    // Gửi lại request với access token mới.
    const retryHeaders = new Headers(headers);
    const newToken = tokenStorage.getAccessToken();

    if (newToken) {
      retryHeaders.set('Authorization', `Bearer ${newToken}`);
    }

    try {
      response = await fetch(buildApiUrl(path), {
        ...init,
        headers: retryHeaders,
      });
    } catch {
      throw new ApiError('Không thể kết nối đến máy chủ.', 0);
    }

    // Không thử refresh lần thứ hai trong cùng request.
    if (response.status === 401) {
      tokenStorage.clear();
      redirectToLogin();

      throw new ApiError(
        'Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.',
        401,
      );
    }
  }

  return parseResponse<T>(response);
}

export const http = {
  get<T>(
    path: string,
    options?: Omit<RequestOptions, 'body'>,
  ): Promise<T> {
    return request<T>(path, { ...options, method: 'GET' });
  },

  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'body'>,
  ): Promise<T> {
    return request<T>(path, { ...options, method: 'POST', body });
  },

  put<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'body'>,
  ): Promise<T> {
    return request<T>(path, { ...options, method: 'PUT', body });
  },

  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'body'>,
  ): Promise<T> {
    return request<T>(path, { ...options, method: 'PATCH', body });
  },

  delete<T>(
    path: string,
    options?: Omit<RequestOptions, 'body'>,
  ): Promise<T> {
    return request<T>(path, { ...options, method: 'DELETE' });
  },
};
