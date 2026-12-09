import { http } from '@/lib/http/http-client';
import type { RevenueFilters, RevenueReport } from '../types/revenue-report.type';

export const revenueReportService = {
  getRevenue: (filters: RevenueFilters, signal?: AbortSignal) => {
    const params = new URLSearchParams({ from: filters.from, to: filters.to });
    if (filters.brandId) params.set('brandId', filters.brandId);
    if (filters.categoryId) params.set('categoryId', filters.categoryId);
    return http.get<RevenueReport>('/admin/reports/revenue?' + params, { signal });
  },
};
