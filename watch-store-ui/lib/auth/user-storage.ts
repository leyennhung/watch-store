// Lưu thông tin người dùng sau đăng nhập qua Cookie để đồng bộ cả Server và Client
import type { LoginResponse } from '@/features/auth/types/auth.type';
import { getCookie, setCookie, deleteCookie } from '@/lib/http/cookies';

const USER_KEY = 'auth_user';
const AUTH_USER_EVENT = 'auth-user-changed';

export type AuthUser = Pick<
  LoginResponse,
  'userId' | 'email' | 'fullName' | 'roles' | 'permissions'
>;

export function getAuthUserSnapshot(): string | null {
  return getCookie(USER_KEY);
}

export function parseAuthUserSnapshot(
  raw: string | null,
): AuthUser | null {
  if (!raw) return null;

  try {
    const user: unknown = JSON.parse(raw);

    if (
      typeof user !== 'object' ||
      user === null ||
      !('userId' in user) ||
      !('email' in user) ||
      !('fullName' in user) ||
      !('roles' in user) ||
      !('permissions' in user) ||
      typeof user.userId !== 'string' ||
      typeof user.email !== 'string' ||
      typeof user.fullName !== 'string' ||
      !Array.isArray(user.roles) ||
      !user.roles.every((role) => typeof role === 'string') ||
      !Array.isArray(user.permissions) ||
      !user.permissions.every(
        (permission) => typeof permission === 'string',
      )
    ) {
      return null;
    }

    return {
      userId: user.userId,
      email: user.email,
      fullName: user.fullName,
      roles: user.roles,
      permissions: user.permissions,
    };
  } catch {
    return null;
  }
}

export function getAuthUser(): AuthUser | null {
  return parseAuthUserSnapshot(getAuthUserSnapshot());
}

export function subscribeAuthUser(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  window.addEventListener('storage', callback);
  window.addEventListener(AUTH_USER_EVENT, callback);

  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(AUTH_USER_EVENT, callback);
  };
}

function notifyAuthUserChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_USER_EVENT));
  }
}

export function setAuthUser(user: LoginResponse): void {
  const authUser: AuthUser = {
    userId: user.userId,
    email: user.email,
    fullName: user.fullName,
    roles: user.roles ?? [],
    permissions: user.permissions ?? [],
  };

  setCookie(USER_KEY, JSON.stringify(authUser), { days: 7 });
  notifyAuthUserChanged();
}

export function clearAuthUser(): void {
  deleteCookie(USER_KEY);
  notifyAuthUserChanged();
}
