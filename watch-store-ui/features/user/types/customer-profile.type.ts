export interface CustomerProfile {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  emailVerified: boolean;
  createdAt: string;
}
