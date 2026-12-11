import { NextRequest, NextResponse } from 'next/server';
import { getLoginRedirect } from '@/features/auth/utils/login-redirect';
import type { LoginResponse } from '@/features/auth/types/auth.type';
import { getGoogleConfig, googleCookieOptions, googleDigest, googleFlowCookie } from '@/lib/auth/google-oauth';
import { setSessionCookies } from '@/lib/auth/server-session';
import { buildApiUrl } from '@/lib/http/http-client';
import { REFRESH_TOKEN_MAX_AGE_SECONDS } from '@/lib/http/token';

export async function GET(request: NextRequest) {
  const config = getGoogleConfig();
  const [state, nonce, verifier, sessionBinding] = (request.cookies.get(googleFlowCookie)?.value ?? '').split('.');
  const link = Boolean(sessionBinding);

  function redirect(path: string) {
    const response = NextResponse.redirect(new URL(path, config?.origin ?? request.url));
    response.cookies.set(googleFlowCookie, '', { ...googleCookieOptions, maxAge: 0 });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  }

  const fail = (reason: string) => redirect(`${link ? '/profile' : '/login'}?google=${reason}`);
  if (!config) return fail('unavailable');
  if (!state || !nonce || !verifier || request.nextUrl.searchParams.get('state') !== state) return fail('invalid');
  const code = request.nextUrl.searchParams.get('code');
  if (!code) return fail(request.nextUrl.searchParams.get('error') === 'access_denied' ? 'cancelled' : 'invalid');
  const accessToken = request.cookies.get('access_token')?.value;
  if (link && (!accessToken || googleDigest(accessToken) !== sessionBinding)) return fail('session');

  try {
    const googleResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: config.redirectUri,
        grant_type: 'authorization_code',
        code_verifier: verifier,
      }),
    });
    if (!googleResponse.ok) return fail('invalid');
    const { id_token: idToken } = await googleResponse.json();
    if (typeof idToken !== 'string') return fail('invalid');

    const headers = new Headers({
      'Content-Type': 'application/json',
      'User-Agent': request.headers.get('user-agent') ?? 'unknown',
    });
    if (link) headers.set('Authorization', `Bearer ${accessToken}`);
    const backend = await fetch(buildApiUrl(link ? '/auth/google/link' : '/auth/google'), {
      method: 'POST', headers, cache: 'no-store', signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({ idToken, nonce }),
    });
    if (backend.status === 409) return fail(link ? 'link-conflict' : 'existing');
    if (backend.status === 403 || backend.status === 423) return fail('forbidden');
    if (link && backend.status === 401) return fail('session');
    if (!backend.ok) return fail('unavailable');
    if (link) return redirect('/profile?google=linked');

    const body = await backend.json();
    const data = body && typeof body.code === 'number' && 'data' in body ? body.data : body;
    if (!data || typeof data.accessToken !== 'string' || typeof data.refreshToken !== 'string'
      || typeof data.userId !== 'string' || typeof data.email !== 'string' || typeof data.fullName !== 'string'
      || !Array.isArray(data.roles) || !Array.isArray(data.permissions)) return fail('unavailable');

    const session: LoginResponse = data;
    const response = redirect(getLoginRedirect(session));
    setSessionCookies(response, session.accessToken, session.refreshToken);
    response.cookies.set('auth_user', JSON.stringify({
      userId: session.userId, email: session.email, fullName: session.fullName,
      roles: session.roles, permissions: session.permissions,
    }), {
      path: '/', sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
      maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS,
    });
    return response;
  } catch {
    return fail('unavailable');
  }
}
