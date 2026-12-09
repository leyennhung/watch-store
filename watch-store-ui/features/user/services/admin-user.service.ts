import { http } from '@/lib/http/http-client';
import type {AdminCustomerDetail, AdminPermission, AdminStaffDetail, AdminUserListParams, CustomerListResponse, CustomerOrderHistory, StaffListResponse, UpdateStaffPermissionsRequest, UpdateUserRoleRequest, UpdateUserRoleResponse, UpdateUserStatusRequest, UpdateUserStatusResponse,} from '../types/admin-user.type';

function buildUserQuery(params: AdminUserListParams = {},): string {
  const query = new URLSearchParams();
  if (params.keyword?.trim()) {
    query.set('keyword', params.keyword.trim());
  }
  if (params.status) {
    query.set('status', params.status);
  }
  if (params.page !== undefined) {
    query.set('page', String(params.page));
  }
  if (params.size !== undefined) {
    query.set('size', String(params.size));
  }
  if (params.sort) {
    query.set('sort', params.sort);
  }
  const search = query.toString();
  return search ? `?${search}` : '';
}

export const adminUserService = {

  // GET /api/v1/mgmt/users/customers
  getCustomers: (
    params: AdminUserListParams = {},
  ): Promise<CustomerListResponse> =>
    http.get<CustomerListResponse>(
      `/mgmt/users/customers${buildUserQuery(params)}`,
    ),

  // GET /api/v1/mgmt/users/staff
  getStaff: (
    params: AdminUserListParams = {},
  ): Promise<StaffListResponse> =>
    http.get<StaffListResponse>(
      `/mgmt/users/staff${buildUserQuery(params)}`,
    ),

    // PUT /api/v1/mgmt/users/{id}/status
    updateStatus: (userId: string, request: UpdateUserStatusRequest,): Promise<UpdateUserStatusResponse> =>
        http.patch<UpdateUserStatusResponse>(
            `/mgmt/users/${encodeURIComponent(userId)}/status`,
            request,
        ),
    // Detail customer 
    getCustomerById: (id: string) =>
        http.get<AdminCustomerDetail>(
            `/mgmt/users/customers/${encodeURIComponent(id)}`
        ),

    // Lịch sử và chi tiêu theo từng khách hàng.
    getCustomerOrders: (id: string, page = 0, signal?: AbortSignal) =>
        http.get<CustomerOrderHistory>(
            '/mgmt/users/customers/' + encodeURIComponent(id) + '/orders?page=' + page,
            { signal },
        ),

    // Detail staff
    getStaffById: (id: string) =>
         http.get<AdminStaffDetail>(
             `/mgmt/users/staff/${encodeURIComponent(id)}`,
        ),

    // Lấy tất cả permission
    getPermissions: () =>
    http.get<AdminPermission[]>('/mgmt/permissions'),

    // PUT update role
    updateRole: (id: string, request: UpdateUserRoleRequest) =>
    http.put<UpdateUserRoleResponse>(
        `/mgmt/users/${encodeURIComponent(id)}/roles`,
        request,
    ),

    // Update permission
    updateStaffPermissions: (id: string, request: UpdateStaffPermissionsRequest) =>
    http.put<AdminStaffDetail>(
        `/mgmt/users/staff/${encodeURIComponent(id)}/permissions`,
        request,
    ),
};
