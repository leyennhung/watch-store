import { NextRequest, NextResponse } from 'next/server';
import { buildApiUrl } from '@/lib/http/http-client';

function clearSessionCookies(
  response: NextResponse,
): NextResponse {
  const cookieOptions = {
    path: '/',
    maxAge: 0,
  };

  response.cookies.set(
    'access_token',
    '',
    cookieOptions,
  );

  response.cookies.set(
    'refresh_token',
    '',
    cookieOptions,
  );

  response.cookies.set(
    'auth_user',
    '',
    cookieOptions,
  );

  response.headers.set(
    'Cache-Control',
    'no-store',
  );

  return response;
}

export async function POST(request: NextRequest) {
  const refreshToken =
    request.cookies.get('refresh_token')?.value;

  // Không còn Refresh Token:
  // vẫn đảm bảo xóa toàn bộ Cookie xác thực.
  if (!refreshToken) {
    return clearSessionCookies(
      NextResponse.json({
        success: true,
      }),
    );
  }

  try {
    const backendResponse = await fetch(
      buildApiUrl('/auth/logout'),
      {
        method: 'POST',

        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          refreshToken,
        }),

        cache: 'no-store',

        signal: AbortSignal.timeout(5000),
      },
    );

    if (!backendResponse.ok) {
      return clearSessionCookies(
        NextResponse.json(
          {
            success: false,
            message:
              'Không thể thu hồi phiên đăng nhập trên máy chủ.',
          },
          {
            status: 502,
          },
        ),
      );
    }

    return clearSessionCookies(
      NextResponse.json({
        success: true,
      }),
    );
  } catch (error) {
    console.error(
      'Backend logout failed:',
      error,
    );

    return clearSessionCookies(
      NextResponse.json(
        {
          success: false,
          message:
            'Không thể kết nối đến máy chủ để đăng xuất.',
        },
        {
          status: 502,
        },
      ),
    );
  }
}