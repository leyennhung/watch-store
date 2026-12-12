import { createHash, randomBytes } from 'node:crypto';

export const googleFlowCookie = 'google_oauth_flow';
export const googleCookieOptions = {
  path: '/api/auth/google',
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
};

export function getGoogleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = process.env.GOOGLE_REDIRECT_URI?.trim();
  if (!clientId || !clientSecret || !redirectUri) return null;
  try {
    const origin = new URL(redirectUri).origin;
    if (origin === 'null') return null;
    return { clientId, clientSecret, redirectUri, origin };
  } catch {
    return null;
  }
}

export function googleRandom() {
  return randomBytes(32).toString('base64url');
}

export function googleDigest(value: string) {
  return createHash('sha256').update(value).digest('base64url');
}
