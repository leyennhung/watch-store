'use client';
import { useEffect, useState } from 'react';
import { adminProductService } from '@/features/products/services/products/admin-product.service';
import { ProductStatsResponse } from '@/features/products/types/product-admin.type';

type Props = {
  reloadKey?: number;
};

type StatCardProps = {
  label: string;
  value: number;
  unit: string;
  foot: string;
  tone?: string;
};

function StatCard({ label, value, unit, foot, tone = 'text-[#0f1f3d]' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-stone-500">
        {label}
      </p>

      <p className={`mt-2 font-display text-3xl ${tone}`}>
        {value.toLocaleString('vi-VN')}{' '}
        <span className="font-sans text-xs font-normal text-stone-500">{unit}</span>
      </p>

      <p className="mt-3 border-t border-stone-100 pt-2 text-[11px] text-stone-500">
        {foot}
      </p>
    </div>
  );
}

export default function ProductStats({ reloadKey = 0 }: Props) {
  const [stats, setStats] = useState<ProductStatsResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    adminProductService.getProductStats()
      .then((data) => {
        if (cancelled) return;
        setStats(data);
        setError('');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Không tải được thống kê sản phẩm.');
      });

    return () => { cancelled = true; };
  }, [reloadKey]);

  const total = stats?.total ?? 0;
  const active = stats?.active ?? 0;
  const hidden = (stats?.inactive ?? 0) + (stats?.draft ?? 0);
  const outOfStock = stats?.outOfStock ?? 0;

  return (
    <div className="space-y-3">
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tổng số sản phẩm"
          value={total}
          unit="sản phẩm"
          foot="Tổng số sản phẩm trong hệ thống"
        />

        <StatCard
          label="Đang kinh doanh"
          value={active}
          unit="sản phẩm"
          foot="Sản phẩm đang được mở bán"
        />

        <StatCard
          label="Tạm ẩn / Bản nháp"
          value={hidden}
          unit="sản phẩm"
          foot="Sản phẩm chưa được mở bán"
          tone="text-amber-600"
        />

        <StatCard
          label="Hết hàng"
          value={outOfStock}
          unit="sản phẩm"
          foot="Sản phẩm cần bổ sung hàng"
          tone="text-red-600"
        />
      </div>
    </div>
  );
}