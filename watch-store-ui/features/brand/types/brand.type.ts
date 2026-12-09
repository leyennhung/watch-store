
export type BrandStatus = 'ACTIVE' | 'INACTIVE';

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo: string | null;
  publicId: string | null;
  country: string | null;
  description: string | null;
  status: BrandStatus;
}

export interface BrandRequest {
  name: string;
  slug: string;
  country?: string | null;
  logo?: string | null;
  publicId?: string | null;
  description?: string | null;
  status?: BrandStatus | null;
}

// Cloudinary
export interface AdminMediaUploadResponse {
  url: string;
  fileName: string;
  publicId: string;
}
