'use client';

import { useMemo, useSyncExternalStore } from 'react';

import {
  subscribeAuthUser,
  getAuthUserSnapshot,
  parseAuthUserSnapshot,
} from '@/lib/auth/user-storage';

function getServerSnapshot(): undefined {
  return undefined;
}

export function useAuthUser() {
  const snapshot = useSyncExternalStore(
    subscribeAuthUser,
    getAuthUserSnapshot,
    getServerSnapshot,
  );

  const user = useMemo(
    () => parseAuthUserSnapshot(snapshot ?? null),
    [snapshot],
  );

  const roles = user?.roles ?? [];
  const permissions = user?.permissions ?? [];

  // Kiểm tra role, hỗ trợ cả ADMIN và ROLE_ADMIN
  const hasRole = (role: string): boolean => {
    const normalizedRole = role.replace(/^ROLE_/, '');

    return roles.some(
      (r) => r.replace(/^ROLE_/, '') === normalizedRole,
    );
  };

  // Có ít nhất một role
  const hasAnyRole = (...requiredRoles: string[]): boolean =>
    requiredRoles.some(hasRole);

  // Có tất cả role
  const hasAllRoles = (...requiredRoles: string[]): boolean =>
    requiredRoles.every(hasRole);

  // Kiểm tra permission
  const hasPermission = (permission: string): boolean =>
    permissions.includes(permission);

  // Có ít nhất một permission
  const hasAnyPermission = (
    ...requiredPermissions: string[]
  ): boolean =>
    requiredPermissions.some(hasPermission);

  // Có tất cả permission
  const hasAllPermissions = (
    ...requiredPermissions: string[]
  ): boolean =>
    requiredPermissions.every(hasPermission);

  const isAdmin = hasRole('ADMIN');
  const isStaff = hasRole('STAFF');
  const isCustomer = hasRole('CUSTOMER');

  return {
    // Thông tin tài khoản
    user,
    userId: user?.userId ?? null,
    roles,
    permissions,

    // Trạng thái xác thực phía frontend
    isLoading: snapshot === undefined,
    isAuthenticated: user !== null,

    // Role
    isAdmin,
    isStaff,
    isCustomer,
    isStaffOrAdmin: isStaff || isAdmin,

    // Hàm kiểm tra quyền
    hasRole,
    hasAnyRole,
    hasAllRoles,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
}