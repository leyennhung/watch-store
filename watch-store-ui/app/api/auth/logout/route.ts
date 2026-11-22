import { NextRequest, NextResponse } from 'next/server';
import { buildApiUrl } from '@/lib/http/http-client';

function clearSessionCookies(response: NextResponse): NextResponse {
  response.cookies.set('access_token', '', { path: '/', maxAge: 0 });
  response.cookies.set('refresh_token', '', { path: '/', maxAge: 0 });
  return response;
}

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get('refresh_token')?.value;

  if (!refreshToken) {
    return clearSessionCookies(NextResponse.json({ success: true }));
  }

  try {
    const backendResponse = await fetch(buildApiUrl('/auth/logout'), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });

    if (!backendResponse.ok) {
      return clearSessionCookies(
        NextResponse.json(
          { message: 'Không thể thu hồi phiên đăng nhập trên máy chủ.' },
          { status: 502 },
        ),
      );
    }

    return clearSessionCookies(NextResponse.json({ success: true }));
  } catch {
    return clearSessionCookies(
      NextResponse.json(
        { message: 'Không thể kết nối đến máy chủ để đăng xuất.' },
        { status: 502 },
      ),
    );
  }
}
