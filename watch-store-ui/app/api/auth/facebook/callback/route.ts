import { NextRequest, NextResponse } from 'next/server';
import type { LoginResponse } from '@/features/auth/types/auth.type';
import { getLoginRedirect } from '@/features/auth/utils/login-redirect';
import { facebookCookieOptions, facebookFlowCookie, getFacebookConfig } from '@/lib/auth/facebook-oauth';
import { oauthDigest, setSocialSessionCookies } from '@/lib/auth/server-session';
import { buildApiUrl } from '@/lib/http/http-client';

export async function GET(request: NextRequest) {
  const config = getFacebookConfig();
  const [state, binding] = (request.cookies.get(facebookFlowCookie)?.value ?? '').split('.');
  const link = Boolean(binding);

  function redirect(path: string) {
    const response = NextResponse.redirect(new URL(path, config?.origin ?? request.url));
    response.cookies.set(facebookFlowCookie, '', { ...facebookCookieOptions, maxAge: 0 });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  }

  const fail = (reason: string) => redirect(`${link ? '/profile' : '/login'}?facebook=${reason}`);
  if (!config) return fail('unavailable');
  if (!state || request.nextUrl.searchParams.get('state') !== state) return fail('invalid');
  const code = request.nextUrl.searchParams.get('code');
  if (!code) return fail(request.nextUrl.searchParams.has('error') ? 'cancelled' : 'invalid');
  const accessToken = request.cookies.get('access_token')?.value;
  if (link && (!accessToken || oauthDigest(accessToken) !== binding)) return fail('session');

  try {
    const headers = new Headers({
      'Content-Type': 'application/json',
      'User-Agent': request.headers.get('user-agent') ?? 'unknown',
    });
    if (link) headers.set('Authorization', `Bearer ${accessToken}`);
    const backend = await fetch(buildApiUrl(link ? '/auth/facebook/link' : '/auth/facebook'), {
      method: 'POST', headers, cache: 'no-store', signal: AbortSignal.timeout(22_000),
      body: JSON.stringify({ code }),
    });
    if (backend.status === 409) return fail(link ? 'link-conflict' : 'existing');
    if (backend.status === 403 || backend.status === 423) return fail('forbidden');
    if (link && backend.status === 401) return fail('session');
    if (!backend.ok) return fail('unavailable');
    if (link) return redirect('/profile?facebook=linked');

    const body = await backend.json();
    const data = body && typeof body.code === 'number' && 'data' in body ? body.data : body;
    if (!data || typeof data.accessToken !== 'string' || typeof data.refreshToken !== 'string'
      || typeof data.userId !== 'string' || typeof data.email !== 'string' || typeof data.fullName !== 'string'
      || !Array.isArray(data.roles) || !Array.isArray(data.permissions)) return fail('unavailable');

    const session: LoginResponse = data;
    const response = redirect(getLoginRedirect(session));
    setSocialSessionCookies(response, session);
    return response;
  } catch {
    return fail('unavailable');
  }
}
