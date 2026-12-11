export const facebookFlowCookie = 'facebook_oauth_flow';
export const facebookCookieOptions = {
  path: '/api/auth/facebook',
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
};

export function getFacebookConfig() {
  const appId = process.env.FACEBOOK_APP_ID?.trim();
  const redirectUri = process.env.FACEBOOK_REDIRECT_URI?.trim();
  if (!appId || !redirectUri) return null;
  try {
    const url = new URL(redirectUri);
    if (url.origin === 'null') return null;
    return { appId, redirectUri, origin: url.origin };
  } catch {
    return null;
  }
}
