import { NextRequest, NextResponse } from 'next/server';
import { newOAuthState, oauthDigest } from '@/lib/auth/server-session';
import { facebookCookieOptions, facebookFlowCookie, getFacebookConfig } from '@/lib/auth/facebook-oauth';

export function GET(request: NextRequest) {
  const link = request.nextUrl.searchParams.get('mode') === 'link';
  const config = getFacebookConfig();
  if (!config) return NextResponse.redirect(new URL(link ? '/profile?facebook=unavailable' : '/login?facebook=unavailable', request.url));
  const accessToken = request.cookies.get('access_token')?.value;
  if (link && !accessToken) return NextResponse.redirect(new URL('/login?facebook=session', config.origin));

  const state = newOAuthState();
  const authorization = new URL('https://www.facebook.com/v27.0/dialog/oauth');
  authorization.search = new URLSearchParams({
    client_id: config.appId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: 'email,public_profile',
    state,
  }).toString();
  const response = NextResponse.redirect(authorization);
  const binding = link && accessToken ? oauthDigest(accessToken) : '';
  response.cookies.set(facebookFlowCookie, `${state}.${binding}`, { ...facebookCookieOptions, maxAge: 600 });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
