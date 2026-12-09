import Image from 'next/image';
import Link from 'next/link';
import { ClipboardList, PackageCheck, PackagePlus, RotateCcw, Watch } from 'lucide-react';
import type { DashboardOverview } from '../types/dashboard.type';
import { dashboardCount, panelClass } from '../utils/dashboard-display';

export function DashboardWorkQueue({ queue }: { queue: DashboardOverview['workQueue'] }) {
  const rows = [
    { label: 'Đơn hàng chờ xác nhận', value: queue.awaitingConfirmation, icon: ClipboardList },
    { label: 'Đơn hàng chờ bàn giao', value: queue.awaitingDispatch, icon: PackageCheck },
    { label: 'Phiếu nhập chưa hoàn tất', value: queue.pendingReceipts, icon: PackagePlus },
    { label: 'Hoàn tiền cần xử lý', value: queue.refundsToHandle, icon: RotateCcw },
  ];
  return (
    <section className={panelClass}>
      <h2 className="font-display text-xl">Công việc cần xử lý</h2>
      <ul className="mt-3 divide-y divide-stone-100">
        {rows.map(({ label, value, icon: Icon }) => (
          <li key={label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="flex items-center gap-2 text-stone-700">
              <span className="rounded-md bg-[#f4efe4] p-1.5 text-[#8a6a2d]"><Icon size={15} aria-hidden="true" /></span>{label}
            </span>
            <strong className="tabular-nums">{dashboardCount.format(value)}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DashboardProductCell({ name, slug, imageUrl, sku }: {
  name: string;
  slug: string;
  imageUrl: string | null;
  sku?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded bg-[#f4efe4] text-stone-500">
        {imageUrl ? <Image src={imageUrl} alt="" width={36} height={36} unoptimized className="size-full object-contain" />
          : <Watch size={15} aria-hidden="true" />}
      </span>
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {slug ? <Link href={'/products/' + encodeURIComponent(slug)}
          className="block font-display text-sm font-semibold hover:text-[#8a6a2d] hover:underline">{name}</Link>
          : <span className="block font-display text-sm font-semibold">{name}</span>}
        {sku && <span className="block text-[11px] text-stone-600">{sku}</span>}
      </span>
    </div>
  );
}

export function DashboardTopProducts({ products }: { products: DashboardOverview['topProducts'] }) {
  const max = Math.max(1, ...products.map(product => product.quantitySold));
  return (
    <section className={panelClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl">Sản phẩm bán chạy</h2>
        <span className="rounded-md bg-[#f4efe4] px-2 py-1 text-[11px] font-medium text-[#795a2b]">7 ngày gần nhất</span>
      </div>
      {products.length ? <ul className="mt-3 divide-y divide-stone-100">
        {products.map(product => (
          <li key={product.variantId} className="py-2.5">
            <div className="flex items-center justify-between gap-3 text-xs">
              <DashboardProductCell name={product.productName} sku={product.sku} slug={product.productSlug} imageUrl={product.imageUrl} />
              <strong className="shrink-0">{dashboardCount.format(product.quantitySold)} chiếc</strong>
            </div>
            <div aria-hidden="true" className="mb-0.5 ml-11 mt-2 h-1 overflow-hidden rounded-full bg-[#f4efe4]">
              <div className="h-full rounded-full bg-[#c3984d]" style={{ width: product.quantitySold * 100 / max + '%' }} />
            </div>
          </li>
        ))}
      </ul> : <p className="mt-4 text-sm text-stone-600">Chưa có sản phẩm bán trong 7 ngày gần nhất.</p>}
    </section>
  );
}
