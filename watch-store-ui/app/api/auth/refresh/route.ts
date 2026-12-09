import { NextRequest, NextResponse } from 'next/server';
import { buildApiUrl } from '@/lib/http/http-client';
import { ACCESS_TOKEN_MAX_AGE_SECONDS } from '@/lib/http/token';

type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
};

type ApiEnvelope<T> = {
  code: number;
  message: string;
  data?: T;
};

function unauthorized(message: string): NextResponse {
  const response = NextResponse.json({ message }, { status: 401 });
  response.cookies.set('access_token', '', { path: '/', maxAge: 0 });
  response.cookies.set('refresh_token', '', { path: '/', maxAge: 0 });
  return response;
}

export async function POST(request: NextRequest) {
  // Đọc refresh token từ cookie của trình duyệt.
  const refreshToken = request.cookies.get('refresh_token')?.value;

  if (!refreshToken) {
    return unauthorized('Không tìm thấy refresh token.');
  }

  try {
    // Gọi Spring Boot để lấy cặp token mới.
    const response = await fetch(buildApiUrl('/auth/refresh'), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });

    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) {
        return unauthorized('Refresh token không hợp lệ hoặc đã hết hạn.');
      }
      return NextResponse.json(
        { message: 'Máy chủ xác thực tạm thời không thể làm mới phiên đăng nhập.' },
        { status: 502 },
      );
    }

    const body = await response.json();

    // Hỗ trợ cả response trực tiếp và ApiEnvelope.
    const envelope =
      body &&
      typeof body.code === 'number' &&
      typeof body.message === 'string'
        ? (body as ApiEnvelope<RefreshResponse>)
        : null;

    if (envelope && (envelope.code < 200 || envelope.code >= 300)) {
      return unauthorized('Refresh token không hợp lệ hoặc đã hết hạn.');
    }

    const tokens: RefreshResponse = envelope ? envelope.data! : body;

    if (
      !tokens ||
      typeof tokens.accessToken !== 'string' ||
      typeof tokens.refreshToken !== 'string'
    ) {
      return NextResponse.json(
        { message: 'Dữ liệu refresh token không hợp lệ.' },
        { status: 502 },
      );
    }

    const result = NextResponse.json({ success: true });

    const cookieOptions = {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
    };

    // Access token: 30 phút.
    result.cookies.set('access_token', tokens.accessToken, {
      ...cookieOptions,
      maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS,
    });

    // Refresh token: 7 ngày.
    result.cookies.set('refresh_token', tokens.refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60,
    });

    return result;
  } catch {
    return NextResponse.json(
      { message: 'Không thể kết nối đến máy chủ.' },
      { status: 502 },
    );
  }
}