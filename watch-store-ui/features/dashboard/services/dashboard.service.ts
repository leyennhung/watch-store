import { http } from '@/lib/http/http-client';
import type { DashboardDateRange, DashboardOverview } from '../types/dashboard.type';

export const dashboardService = {
  getOverview: ({ from, to }: DashboardDateRange, signal?: AbortSignal) => {
    const params = new URLSearchParams({ from, to });
    return http.get<DashboardOverview>('/admin/dashboard/overview?' + params, { signal });
  },
};
