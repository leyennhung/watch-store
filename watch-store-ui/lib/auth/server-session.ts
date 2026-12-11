import type { NextResponse } from 'next/server';
import { createHash, randomBytes } from 'node:crypto';
import type { LoginResponse } from '@/features/auth/types/auth.type';
import { ACCESS_TOKEN_MAX_AGE_SECONDS, REFRESH_TOKEN_MAX_AGE_SECONDS } from '@/lib/http/token';

export function newOAuthState() {
  return randomBytes(32).toString('base64url');
}

export function oauthDigest(value: string) {
  return createHash('sha256').update(value).digest('base64url');
}

export function setSessionCookies(response: NextResponse, accessToken: string, refreshToken: string) {
  const options = { path: '/', sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };

  response.cookies.set('access_token', accessToken, { ...options, maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS });
  response.cookies.set('refresh_token', refreshToken, {
    ...options, httpOnly: true, maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS,
  });
  response.headers.set('Cache-Control', 'no-store');
}

export function setSocialSessionCookies(response: NextResponse, session: LoginResponse) {
  setSessionCookies(response, session.accessToken, session.refreshToken);
  response.cookies.set('auth_user', JSON.stringify({
    userId: session.userId, email: session.email, fullName: session.fullName,
    roles: session.roles, permissions: session.permissions,
  }), {
    path: '/', sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS,
  });
}
