import { NextRequest, NextResponse } from 'next/server';
import { buildApiUrl } from '@/lib/http/http-client';
import { setSessionCookies } from '@/lib/auth/server-session';

/**
 * Đăng nhập qua Next.js (BFF):
 * - Gọi Spring Boot /auth/login.
 * - Ghi access_token (JS đọc được) và refresh_token (HttpOnly) vào Cookie.
 * - Chỉ trả thông tin user về trình duyệt, không trả token.
 */
export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null);

  if (
    !payload ||
    typeof payload.email !== 'string' ||
    typeof payload.password !== 'string'
  ) {
    return NextResponse.json(
      { message: 'Dữ liệu đăng nhập không hợp lệ.' },
      { status: 400 },
    );
  }

  let backend: Response;

  try {
    backend = await fetch(buildApiUrl('/auth/login'), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        // Giữ User-Agent thật của trình duyệt cho bảng user_sessions
        'User-Agent': request.headers.get('user-agent') ?? 'unknown',
      },
      body: JSON.stringify({
        email: payload.email,
        password: payload.password,
      }),
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json(
      { message: 'Không thể kết nối đến máy chủ.' },
      { status: 502 },
    );
  }

  const body = await backend.json().catch(() => null);

  if (!backend.ok) {
    return NextResponse.json(
      { message: body?.message ?? 'Đăng nhập thất bại.' },
      { status: backend.status },
    );
  }

  // Hỗ trợ cả response trực tiếp và ApiEnvelope { code, message, data }
  const data =
    body && typeof body.code === 'number' && 'data' in body
      ? body.data
      : body;

  if (
    !data ||
    typeof data.accessToken !== 'string' ||
    typeof data.refreshToken !== 'string'
  ) {
    return NextResponse.json(
      { message: 'Backend không trả về đầy đủ token.' },
      { status: 502 },
    );
  }

  // Không bao giờ trả token về cho JavaScript
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { accessToken, refreshToken, tokenType, ...user } = data;

  const response = NextResponse.json(user);
  setSessionCookies(response, accessToken, refreshToken);

  return response;
}
