export type SupplierStatus = 'ACTIVE' | 'INACTIVE';

export interface SupplierRequest {
  code: string;
  name: string;
  contactName: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  taxCode: string | null;
  note: string | null;
  status: SupplierStatus;
}

export interface Supplier extends SupplierRequest {
  id: number;
  createdAt: string;
  updatedAt: string;
}
