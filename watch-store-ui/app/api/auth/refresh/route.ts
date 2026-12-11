import { NextRequest, NextResponse } from 'next/server';
import { buildApiUrl } from '@/lib/http/http-client';
import {
  ACCESS_TOKEN_MAX_AGE_SECONDS,
  REFRESH_TOKEN_MAX_AGE_SECONDS,
} from '@/lib/http/token';

type RefreshResponse = {
  accessToken: string;
  // null khi backend trả về trong khoảng ân hạn (request refresh đồng thời)
  refreshToken?: string | null;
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
      !tokens.accessToken
    ) {
      return NextResponse.json(
        { message: 'Dữ liệu refresh token không hợp lệ.' },
        { status: 502 },
      );
    }

    const result = NextResponse.json({ success: true });
    const secure = process.env.NODE_ENV === 'production';

    // Access token: 30 phút, JS đọc được để gắn header Bearer.
    result.cookies.set('access_token', tokens.accessToken, {
      path: '/',
      sameSite: 'lax',
      secure,
      maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS,
    });

    // Refresh token: 7 ngày, HttpOnly.
    // Chỉ ghi đè khi có token mới; trong khoảng ân hạn giữ nguyên cookie hiện tại.
    if (typeof tokens.refreshToken === 'string' && tokens.refreshToken) {
      result.cookies.set('refresh_token', tokens.refreshToken, {
        path: '/',
        sameSite: 'lax',
        secure,
        httpOnly: true,
        maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS,
      });
    }

    result.headers.set('Cache-Control', 'no-store');

    return result;
  } catch {
    return NextResponse.json(
      { message: 'Không thể kết nối đến máy chủ.' },
      { status: 502 },
    );
  }
}