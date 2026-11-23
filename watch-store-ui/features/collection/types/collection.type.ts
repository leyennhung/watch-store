export type CollectionStatus = 'ACTIVE' | 'INACTIVE';

export interface Collection { 
    id: string; 
    brand_id: string; 
    name: string; 
    slug: string; 
    description?: string; 
    image?: string; 
    status: CollectionStatus 
}
export interface AdminCollection {
  id: number;
  brandId: number;
  brandName: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  publicId: string | null;
  status: CollectionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCollectionRequest {
  brandId: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  publicId: string | null;
  status: CollectionStatus;
}

// Cloudinary
export interface AdminMediaUploadResponse {
  url: string;
  fileName: string;
  publicId: string;
}
