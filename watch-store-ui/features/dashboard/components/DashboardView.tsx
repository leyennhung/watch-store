'use client';

import AdminPageTitle from '@/components/admin/AdminPageTitle';
import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { dashboardService } from '../services/dashboard.service';
import { dashboardDate, dashboardRange, panelClass } from '../lib/dashboard-display';
import DashboardFilters from './DashboardFilters';
import { DashboardOrderStatuses, DashboardOrderTrend } from './DashboardOrderCharts';
import { DashboardTopProducts, DashboardWorkQueue } from './DashboardOperations';
import DashboardSummary from './DashboardSummary';
import { DashboardLatestProducts, DashboardRecentOrders, DashboardStockAlerts } from './DashboardTables';

export default function DashboardView() {
  const { isAdmin, hasPermission, userId, isLoading } = useAuthUser();
  if (isLoading) return <p role="status" className="text-sm text-stone-600">Đang kiểm tra quyền truy cập…</p>;
  if (!isAdmin && !hasPermission('DASHBOARD_READ')) {
    return <p className="text-sm text-stone-600">Bạn không có quyền xem tổng quan cửa hàng.</p>;
  }
  const canReadOrders = isAdmin || hasPermission('ORDER_READ') || hasPermission('ORDER_MANAGE');
  return <DashboardContent key={userId} userId={userId} canReadOrders={canReadOrders} />;
}

function DashboardContent({ userId, canReadOrders }: { userId: string | null; canReadOrders: boolean }) {
  const [range, setRange] = useState(() => dashboardRange('week'));
  const overview = useQuery({
    queryKey: ['admin-dashboard', userId, canReadOrders, range],
    queryFn: ({ signal }) => dashboardService.getOverview(range, signal),
    placeholderData: keepPreviousData,
  });
  const data = overview.data;

  return (
    <div className="mx-auto max-w-7xl space-y-4 text-[#0f1f3d]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <AdminPageTitle section="Vận hành cửa hàng">Tổng quan cửa hàng</AdminPageTitle>
          <p data-admin-description>Theo dõi đơn hàng và tình hình vận hành của cửa hàng.</p>
        </div>
        {data && <time dateTime={data.asOfDate} className="text-sm text-stone-600">{dashboardDate(data.asOfDate)}</time>}
      </header>

      {data && <DashboardSummary summary={data.summary} />}

      <section className="space-y-3 rounded-xl border border-stone-200 bg-[#f7f5f0] p-3 sm:p-4" aria-busy={overview.isFetching}>
        <h2 className="font-display text-xl">Thống kê đơn hàng và trạng thái</h2>
        <DashboardFilters applied={data ?? range} onApply={setRange} busy={overview.isFetching} />
        {overview.isPending && <p role="status" className={panelClass + ' text-sm text-stone-600'}>Đang tải dữ liệu Dashboard…</p>}
        {overview.isError && (
          <div role="alert" className={panelClass + ' flex flex-wrap items-center justify-between gap-3 text-sm text-red-700'}>
            <span>{overview.error.message}</span>
            <button type="button" className="font-semibold underline" onClick={() => void overview.refetch()}>Thử lại</button>
          </div>
        )}
        {data && <div className="grid gap-3 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <DashboardOrderTrend points={data.orderTrend} />
          <DashboardOrderStatuses statuses={data.orderStatuses} />
        </div>}
      </section>

      {data && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <DashboardWorkQueue queue={data.workQueue} />
            <DashboardTopProducts products={data.topProducts} />
          </div>
          <div className={'grid gap-4 ' + (canReadOrders ? '2xl:grid-cols-2' : '')}>
            <DashboardStockAlerts alerts={data.stockAlerts} total={data.summary.stockAlertCount} />
            {canReadOrders && <DashboardRecentOrders orders={data.recentOrders} />}
          </div>
          <DashboardLatestProducts products={data.latestProducts} />
        </>
      )}
    </div>
  );
}
