export type WarrantyStatus =
  | 'NOT_FOUND'
  | 'NOT_ACTIVATED'
  | 'NO_WARRANTY'
  | 'ACTIVE'
  | 'EXPIRED'
  | 'REVOKED'
  | 'UNAVAILABLE';

export type WarrantyLookupResponse = {
  warrantyStatus: WarrantyStatus;
  serialNumber?: string | null;
  productName?: string | null;
  productSlug?: string | null;
  sku?: string | null;
  imageUrl?: string | null;
  warrantyDescription?: string | null;
  warrantyDuration?: number | null;
  warrantyUnit?: 'MONTH' | 'YEAR' | null;
  warrantyStartDate?: string | null;
  warrantyEndDate?: string | null;
  remainingDays?: number | null;
};