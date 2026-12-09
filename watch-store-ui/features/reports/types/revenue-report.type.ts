export type CostStatus = 'KNOWN' | 'ESTIMATED' | 'INCOMPLETE';

export interface RevenueFilters {
  from: string;
  to: string;
  brandId: string;
  categoryId: string;
}

export interface RevenueAmounts {
  netRevenue: number;
  costOfGoodsSold: number | null;
  grossProfit: number | null;
  costStatus: CostStatus;
}

export interface RevenuePoint extends RevenueAmounts {
  date: string;
}

export interface RevenueReport {
  from: string;
  to: string;
  currency: string;
  granularity: 'DAY' | 'MONTH';
  summary: RevenueAmounts & { completedOrders: number; missingCostUnits: number };
  trend: RevenuePoint[];
  byBrand: Array<{ brandId: number; brandName: string; netRevenue: number }>;
  byPaymentMethod: Array<{ paymentMethod: string; collectedAmount: number }>;
  topProducts: Array<RevenueAmounts & {
    variantId: number;
    productName: string;
    productSlug: string | null;
    imageUrl: string | null;
    brandName: string | null;
    categoryNames: string[];
    sku: string;
    quantitySold: number;
  }>;
}
