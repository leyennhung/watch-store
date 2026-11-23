export type CategoryStatus = 'ACTIVE' | 'INACTIVE';

export interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  status: CategoryStatus;
  parentId: number | null;
  children: AdminCategory[] | null;
}

export interface AdminCategoryRequest {
  name: string;
  slug: string;
  description: string | null;
  status: CategoryStatus;
  parentId: number | null;
}