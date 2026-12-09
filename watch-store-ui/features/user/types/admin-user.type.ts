import type { OrderPageResponse } from '@/features/orders/types/order.type';


export type UserStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'LOCKED'
  | 'SUSPENDED'
  | 'PENDING_VERIFICATION';

export type UserRole = 'CUSTOMER' | 'STAFF' | 'ADMIN';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  status: UserStatus;
  emailVerified: boolean;
  roles: UserRole[];
  createdAt: string;
  lastLoginAt: string | null;
}

// Query params gửi 
export interface AdminUserListParams {
  keyword?: string;
  status?: UserStatus;
  page?: number;
  size?: number;
  sort?: 'asc' | 'desc';
}

// PageResponse<T> 
export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
}

// Response danh sách khách hàng
export type CustomerListResponse = PageResponse<AdminUser>;

// Response danh sách nhân viên
export type StaffListResponse = PageResponse<AdminUser>;


export interface UpdateUserStatusRequest {
  status: 'ACTIVE' | 'LOCKED';
  reason: string;
}

export interface UpdateUserStatusResponse {
  id: string;
  email: string;
  fullName: string | null;
  status: UserStatus;
}

// Detail staff
export interface StaffPermission {
  id: number;
  name: string;
  description: string | null;
}

export interface StaffLoginSession {
  id: string;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  ipAddress: string | null;
  userAgent: string | null;
}

export interface AdminStaffDetail extends AdminUser {
  permissions: StaffPermission[];
  loginSessions: StaffLoginSession[];
}

// Danh sách permission
export interface AdminPermission {
  id: number;
  name: string;
  description: string | null;
}

// Request update role
export interface UpdateUserRoleRequest {
  role: 'CUSTOMER' | 'STAFF';
}

// Response update role
export interface UpdateUserRoleResponse {
  id: string;
  email: string;
  fullName: string | null;
  roles: UserRole[];
}

// Request update permission
export interface UpdateStaffPermissionsRequest {
  permissionIds: number[];
}

// Detail customer
export interface AdminCustomerDetail extends AdminUser {
  loginSessions: StaffLoginSession[];
}

export interface CustomerOrderHistory {
  orders: OrderPageResponse;
  summary: {
    totalOrders: number;
    completedOrders: number;
    netSpent: number;
    averageOrderValue: number;
    latestOrderAt: string | null;
  };
}
