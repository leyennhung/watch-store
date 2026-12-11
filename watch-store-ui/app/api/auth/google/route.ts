import { NextRequest, NextResponse } from 'next/server';
import { getGoogleConfig, googleCookieOptions, googleDigest, googleFlowCookie, googleRandom } from '@/lib/auth/google-oauth';

export function GET(request: NextRequest) {
  const config = getGoogleConfig();
  if (!config) return NextResponse.redirect(new URL('/login?google=unavailable', request.url));

  const link = request.nextUrl.searchParams.get('mode') === 'link';
  const accessToken = request.cookies.get('access_token')?.value;
  if (link && !accessToken) {
    return NextResponse.redirect(new URL('/login?google=session', config.origin));
  }

  const state = googleRandom();
  const nonce = googleRandom();
  const verifier = googleRandom();
  const authorization = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authorization.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    nonce,
    code_challenge: googleDigest(verifier),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString();

  const response = NextResponse.redirect(authorization);
  response.headers.set('Cache-Control', 'no-store');
  const sessionBinding = link && accessToken ? googleDigest(accessToken) : '';
  response.cookies.set(googleFlowCookie, [state, nonce, verifier, sessionBinding].join('.'), {
    ...googleCookieOptions, maxAge: 600,
  });
  return response;
}
