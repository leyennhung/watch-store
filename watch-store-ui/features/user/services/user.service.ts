import { queryOptions } from '@tanstack/react-query';
import { http } from '@/lib/http/http-client';
import type {
  ChangeCustomerPasswordRequest,
  CustomerAvatarUploadResponse,
  CustomerProfile,
  UpdateCustomerProfileRequest,
} from '../types/customer-profile.type';

export const userService = {
  getProfile: (signal?: AbortSignal) => http.get<CustomerProfile>('/users/me', { signal }),
  updateProfile: (body: UpdateCustomerProfileRequest) => http.patch<CustomerProfile>('/users/me', body),
  changePassword: (body: ChangeCustomerPasswordRequest) => http.put<void>('/users/me/password', body),
  uploadAvatar(file: File) {
    const body = new FormData();
    body.set('file', file);
    return http.post<CustomerAvatarUploadResponse>('/users/me/avatar/upload', body);
  },
};

export const customerProfileQuery = (userId: string | null) => queryOptions({
  queryKey: ['customer-profile', userId] as const,
  queryFn: ({ signal }) => userService.getProfile(signal),
  enabled: !!userId,
  staleTime: 60_000,
});
