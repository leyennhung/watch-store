/**
 * Quản lý Cookie an toàn cho trình duyệt và Next.js
 */

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;

  const nameEQ = `${encodeURIComponent(name)}=`;
  const ca = document.cookie.split(';');

  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) {
      return decodeURIComponent(c.substring(nameEQ.length, c.length));
    }
  }

  return null;
}

export function setCookie(
  name: string,
  value: string,
  options?: {
    days?: number;
    path?: string;
    sameSite?: 'lax' | 'strict' | 'none';
    secure?: boolean;
  },
): void {
  if (typeof document === 'undefined') return;

  const days = options?.days ?? 7;
  const path = options?.path ?? '/';
  const sameSite = options?.sameSite ?? 'lax';
  const isSecure = options?.secure ?? (process.env.NODE_ENV === 'production');

  let expires = '';
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = `; expires=${date.toUTCString()}`;
  }

  const secureFlag = isSecure ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}${expires}; path=${path}; SameSite=${sameSite}${secureFlag}`;
}

export function deleteCookie(name: string, path = '/'): void {
  if (typeof document === 'undefined') return;

  document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${path}; SameSite=lax`;
}

