'use client';

import AdminPageTitle from '@/components/admin/AdminPageTitle';
import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, PackagePlus, Printer } from 'lucide-react';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { adminInventoryService } from '../services/admin-inventory.service';
import type { StockReceipt } from '../types/inventory-admin.type';
import styles from './stock-receipt.module.css';

const ROOT = '/admin/inventory/receipts';
const dateFormatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const statusLabels = { COMPLETED: 'Đã nhập kho', CANCELLED: 'Đã hủy', PENDING: 'Chờ xử lý' };
const button = 'inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold hover:bg-stone-50 disabled:opacity-40';
const primaryButton = 'inline-flex items-center gap-2 rounded-lg bg-[#e3bd70] px-4 py-2.5 text-sm font-semibold hover:bg-[#f4d69f]';

export const formatVnd = (amount: number) => currency.format(amount);
const formatDate = (date: string | null) => date ? dateFormatter.format(new Date(date)) : '—';
const quantity = (receipt: StockReceipt) => receipt.lines.reduce((sum, line) => sum + line.quantity, 0);
const value = (receipt: StockReceipt) => receipt.lines.reduce((sum, line) => sum + (line.unitCost ?? 0) * line.quantity, 0);

export function ReceiptHeader({ title, description }: { title: string; description: string }) {
  return (
    <header>
      <nav aria-label="Điều hướng kho" className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
        <Link href="/admin/inventory" className="hover:text-[#8a6a2d]">Quản lý kho</Link>
        <span aria-hidden="true">/</span>
        <Link href={ROOT} className="hover:text-[#8a6a2d]">Phiếu nhập kho</Link>
      </nav>
      <AdminPageTitle section="Phiếu nhập kho" className="mt-3">{title}</AdminPageTitle>
      <p data-admin-description>{description}</p>
    </header>
  );
}

export function StockReceiptHistory() {
  const { isAdmin, hasPermission } = useAuthUser();
  const allowed = isAdmin || hasPermission('INVENTORY_MANAGE');
  const [page, setPage] = useState(0);
  const receipts = useQuery({
    queryKey: ['stock-receipts', page],
    queryFn: () => adminInventoryService.getReceipts(page),
    enabled: allowed,
  });
  if (!allowed) return <p>Bạn không có quyền xem phiếu nhập kho.</p>;

  const data = receipts.data;
  return (
    <div className="mx-auto max-w-7xl space-y-6 text-[#0f1f3d]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <ReceiptHeader title="Lịch sử phiếu nhập kho" description="Xem các lần nhập kho và mở phiếu để in." />
        <Link data-admin-action className={primaryButton} href={ROOT + '/new'}><PackagePlus size={17} /> Lập phiếu nhập kho</Link>
      </div>
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        {receipts.isPending && <p role="status" className="p-5">Đang tải phiếu nhập…</p>}
        {receipts.isError && <p role="alert" className="p-5 text-red-700">{receipts.error.message}</p>}
        {data && (data.data.length ? (
          <table className="block w-full table-fixed text-left text-sm lg:table">
            <colgroup className="hidden lg:table-column-group">
              <col className="w-[16%]" />
              <col className="w-[15%]" />
              <col className="w-[21%]" />
              <col className="w-[8%]" />
              <col className="w-[16%]" />
              <col className="w-[12%]" />
              <col className="w-[12%]" />
            </colgroup>
            <thead className="sr-only bg-[#f4efe4] text-stone-700 lg:not-sr-only lg:table-header-group">
              <tr>{['Mã phiếu', 'Ngày nhập', 'Nhà cung cấp', 'SL', 'Giá trị khai báo', 'Trạng thái', 'Thao tác'].map(heading => (
                <th key={heading} scope="col" className="px-2 py-3 font-semibold xl:px-3">{heading}</th>
              ))}</tr>
            </thead>
            <tbody className="block divide-y divide-stone-200 lg:table-row-group">
              {data.data.map(receipt => (
                <tr key={receipt.id} className="grid grid-cols-2 gap-x-3 gap-y-3 p-4 hover:bg-[#faf8f3] lg:table-row lg:p-0">
                  <th scope="row" className="col-span-2 min-w-0 break-all text-left text-xs font-semibold lg:px-2 lg:py-4 xl:px-3">
                    <span className="mb-0.5 block font-normal text-stone-500 lg:hidden">Mã phiếu</span>
                    {receipt.receiptCode}
                  </th>
                  <td className="min-w-0 lg:px-2 lg:py-4 xl:px-3">
                    <span className="block text-xs text-stone-500 lg:hidden">Ngày nhập</span>
                    {formatDate(receipt.completedAt)}
                  </td>
                  <td className="min-w-0 [overflow-wrap:anywhere] lg:px-2 lg:py-4 xl:px-3">
                    <span className="block text-xs text-stone-500 lg:hidden">Nhà cung cấp</span>
                    {receipt.supplierName || '—'}
                  </td>
                  <td className="lg:px-2 lg:py-4 xl:px-3">
                    <span className="block text-xs text-stone-500 lg:hidden">Số lượng</span>
                    {quantity(receipt)} chiếc
                  </td>
                  <td className="min-w-0 tabular-nums [overflow-wrap:anywhere] lg:px-2 lg:py-4 xl:px-3">
                    <span className="block text-xs text-stone-500 lg:hidden">Giá trị khai báo</span>
                    {receipt.lines.some(line => line.unitCost != null) ? formatVnd(value(receipt)) : '—'}
                  </td>
                  <td className="self-center lg:px-2 lg:py-4 xl:px-3">
                    <span className={receipt.status === 'COMPLETED'
                      ? 'inline-block rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800'
                      : 'inline-block rounded-md bg-stone-100 px-2 py-1 text-xs font-semibold text-stone-700'}>
                      {statusLabels[receipt.status]}
                    </span>
                  </td>
                  <td className="min-w-0 lg:px-2 lg:py-4 xl:px-3">
                    <Link href={ROOT + '/' + receipt.id} aria-label={'Xem và in phiếu ' + receipt.receiptCode}
                      className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-2 py-1.5 text-xs font-semibold hover:bg-stone-50">
                      <FileText size={14} className="shrink-0" aria-hidden="true" /> Xem phiếu
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="p-5 text-sm text-stone-600">Chưa có phiếu nhập kho.</p>)}
        {data && (page > 0 || data.totalElements > data.size) && (
          <div data-admin-pagination className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 px-4 py-3 text-sm">
            <span>{data.totalElements} phiếu · Trang {page + 1}</span>
            <div className="flex gap-2">
              <button type="button" className={button} disabled={page === 0} onClick={() => setPage(page - 1)}>Trước</button>
              <button type="button" className={button} disabled={(page + 1) * data.size >= data.totalElements}
                onClick={() => setPage(page + 1)}>Sau</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export function StockReceiptDetail({ id, created }: { id: string; created: boolean }) {
  const { isAdmin, hasPermission } = useAuthUser();
  const allowed = isAdmin || hasPermission('INVENTORY_MANAGE');
  const receiptQuery = useQuery({
    queryKey: ['stock-receipt', id],
    queryFn: () => adminInventoryService.getReceipt(id),
    enabled: allowed,
    retry: false,
  });
  if (!allowed) return <p>Bạn không có quyền xem phiếu nhập kho.</p>;

  const receipt = receiptQuery.data;
  return (
    <div className="mx-auto max-w-5xl space-y-5 text-[#0f1f3d]">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={ROOT} className={button}><ArrowLeft size={16} /> Lịch sử phiếu nhập</Link>
        {receipt && <button type="button" className={primaryButton}
          onClick={() => window.print()}><Printer size={17} /> In phiếu</button>}
      </div>
      {receiptQuery.isPending && <p role="status">Đang tải phiếu nhập…</p>}
      {receiptQuery.isError && <p role="alert" className="text-red-700">{receiptQuery.error.message}</p>}
      {receipt && <>
        {created && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 print:hidden">
          Đã nhập kho {quantity(receipt)} chiếc.
        </p>}
        <article data-admin-print className={styles.receipt + ' space-y-6 rounded-xl border border-[#dde1e8] bg-white p-5 sm:p-8'}>
          <header className="flex flex-wrap justify-between gap-4 border-b border-[#b18c47] pb-5">
            <div>
              <p className="text-2xl font-semibold tracking-[0.25em]">WINNIEE</p>
              <p className="mt-1 text-xs font-medium text-[#8a6a2d]">LUXURY WATCHES</p>
              <p className="mt-1 text-sm text-stone-600">Bộ phận quản lý kho</p>
            </div>
            <div className="min-w-0 sm:text-right">
              <p className="text-xs text-stone-600">Mã chứng từ</p>
              <p className="my-1 break-all text-sm font-semibold">{receipt.receiptCode}</p>
              <span className="rounded-full bg-[#f4f5f7] px-2.5 py-1 text-xs font-semibold data-[completed=true]:bg-emerald-50 data-[completed=true]:text-emerald-800"
                data-completed={receipt.status === 'COMPLETED'}>{statusLabels[receipt.status]}</span>
            </div>
          </header>
          <div className="text-center">
            <h1 className="text-2xl font-semibold tracking-wide">PHIẾU NHẬP KHO</h1>
            <p className="mt-2 text-sm text-stone-600">{receipt.completedAt ? 'Ngày nhập · ' + formatDate(receipt.completedAt) : 'Chưa ghi nhận ngày nhập'}</p>
          </div>
          <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2 print:grid-cols-2">
            {[
              ['Nhà cung cấp', receipt.supplierName],
              ['Kho nhập', 'Kho tổng'],
              ['Số hóa đơn / chứng từ', receipt.reference],
              ['Người lập phiếu', receipt.operatorName],
            ].map(([label, content]) => (
              <div key={label} className="min-w-0"><dt className="text-stone-600">{label}</dt>
                <dd className="mt-1 break-words font-medium">{content || '—'}</dd></div>
            ))}
          </dl>
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-stone-200 text-stone-700">
                <tr>
                  <th scope="col" className="py-3 pr-3">STT</th>
                  <th scope="col" className="px-2 py-3">Sản phẩm / SKU</th>
                  <th scope="col" className="px-2 py-3 text-right">SL</th>
                  <th scope="col" className="whitespace-nowrap px-2 py-3 text-right">Đơn giá</th>
                  <th scope="col" className="whitespace-nowrap py-3 pl-2 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {receipt.lines.map((line, index) => (
                  <tr key={line.variantId} className="align-top">
                    <td className="py-3 pr-3 text-stone-600">{index + 1}</td>
                    <th scope="row" className="min-w-32 px-2 py-3 font-medium">{line.productName}
                      <span className="block break-all text-xs text-stone-600">{line.sku}</span></th>
                    <td className="px-2 py-3 text-right">{line.quantity}</td>
                    <td className="whitespace-nowrap px-2 py-3 text-right tabular-nums">{line.unitCost == null ? '—' : formatVnd(line.unitCost)}</td>
                    <td className="whitespace-nowrap py-3 pl-2 text-right tabular-nums">{line.unitCost == null ? '—' : formatVnd(line.unitCost * line.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="space-y-3 rounded-lg bg-[#f4efe4] px-4 py-3 text-sm print:break-inside-avoid">
            <div className="flex justify-between gap-3"><dt>Tổng số lượng</dt><dd className="font-semibold">{quantity(receipt)} chiếc</dd></div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="font-semibold">Tổng giá trị đã khai báo</dt>
              <dd className="text-lg font-semibold tabular-nums">{receipt.lines.some(line => line.unitCost != null) ? formatVnd(value(receipt)) : '—'}</dd>
            </div>
          </dl>
          <section>
            <h2 className="mb-2 font-semibold">Danh sách serial đính kèm</h2>
            <table className="w-full table-fixed border-collapse text-left text-sm">
              <thead className="border-b border-stone-200 text-stone-700">
                <tr><th scope="col" className="w-1/3 py-2 pr-2">SKU</th><th scope="col" className="py-2">Số serial</th></tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {receipt.lines.map(line => (
                  <tr key={line.variantId} className="align-top">
                    <th scope="row" className="break-all py-2 pr-2 font-medium">{line.sku}</th>
                    <td className="py-2 [overflow-wrap:anywhere]">{line.serialNumbers?.join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          {receipt.note && <p className="whitespace-pre-wrap break-words text-sm"><strong>Ghi chú</strong> · {receipt.note}</p>}
          <div className="grid grid-cols-3 gap-2 border-t border-[#dfd4be] pt-5 text-center text-xs sm:text-sm print:break-inside-avoid">
            {['Người lập phiếu', 'Người giao hàng', 'Thủ kho'].map(role => (
              <div key={role}>
                <p className="font-semibold">{role}</p>
                <p className="text-stone-600">(Ký, ghi rõ họ tên)</p>
                <div className="mx-auto mt-14 w-16 border-b border-dotted border-stone-500 sm:w-24" />
              </div>
            ))}
          </div>
        </article>
      </>}
    </div>
  );
}
