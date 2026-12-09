'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { revenueReportService } from '../services/revenue-report.service';
import { reportPanelClass } from '../utils/revenue-display';
import RevenueCharts from './RevenueCharts';
import RevenueReportFilters, { initialRevenueFilters } from './RevenueReportFilters';
import RevenueReportHeader from './RevenueReportHeader';
import RevenueSummary from './RevenueSummary';
import RevenueTopProducts from './RevenueTopProducts';

export default function RevenueReportView() {
  const { isAdmin, isLoading, userId } = useAuthUser();
  if (isLoading) return <p role="status" className="text-sm text-stone-600">Đang kiểm tra quyền truy cập…</p>;
  if (!isAdmin) return <p className="text-sm text-stone-600">Chỉ quản trị viên được xem báo cáo doanh thu.</p>;
  return <RevenueDashboard key={userId} userId={userId} />;
}

function RevenueDashboard({ userId }: { userId: string | null }) {
  const [initialFilters] = useState(initialRevenueFilters);
  const [applied, setApplied] = useState(initialFilters);
  const report = useQuery({
    queryKey: ['admin-revenue-report', userId, applied],
    queryFn: ({ signal }) => revenueReportService.getRevenue(applied, signal),
  });

  return (
    <div className="mx-auto max-w-7xl space-y-5 rounded-xl bg-[#f7f5f0] p-4 text-[#0f1f3d] sm:p-6">
      <RevenueReportHeader report={report.data} busy={report.isFetching || report.isError} />
      <RevenueReportFilters userId={userId} initialFilters={initialFilters} onApply={setApplied} />

      {report.isPending ? <p role="status" className={reportPanelClass + ' text-sm text-stone-600'}>Đang tải báo cáo…</p>
        : report.isError ? <div role="alert" className={reportPanelClass + ' flex flex-wrap items-center justify-between gap-3 text-sm text-red-700'}>
          <span>{report.error.message}</span>
          <button type="button" className="font-semibold underline" onClick={() => void report.refetch()}>Thử lại</button>
        </div> : (
          <>
            <RevenueSummary summary={report.data.summary} />
            <RevenueCharts report={report.data} />
            <RevenueTopProducts products={report.data.topProducts} />
          </>
        )}
    </div>
  );
}
