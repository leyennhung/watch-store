export interface CustomerProfile {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  avatarUrl: string | null;
  status: string;
  roles: string[];
  emailVerified: boolean;
  createdAt: string;
}

export interface CustomerAvatarUploadResponse {
  url: string;
  fileName: string;
  publicId: string;
}

export interface UpdateCustomerProfileRequest {
  fullName?: string;
  phone?: string;
}

export interface ChangeCustomerPasswordRequest {
  currentPassword: string;
  newPassword: string;
}
