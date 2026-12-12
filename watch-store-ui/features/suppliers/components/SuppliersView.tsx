'use client';

import AdminFilterPanel, { AdminFilterReset, AdminFilterSearch, ADMIN_FILTER_INPUT, ADMIN_FILTER_ROW, ADMIN_FILTER_FIELD } from '@/components/admin/AdminFilterPanel';
import AdminPageTitle from '@/components/admin/AdminPageTitle';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import SupplierDialog, { type SupplierDialogAction } from './SupplierDialog';
import { adminSupplierService } from '../services/admin-supplier.service';
import type { Supplier, SupplierStatus } from '../types/supplier.type';

const PAGE_SIZE = 10;
const statusLabels: Record<SupplierStatus, string> = {
  ACTIVE: 'Đang hoạt động',
  INACTIVE: 'Ngừng hoạt động',
};
const button = 'inline-flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-semibold hover:bg-stone-50 disabled:opacity-50';

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

function exportCsv(suppliers: Supplier[]) {
  const rows = [
    ['Mã nhà cung cấp', 'Tên nhà cung cấp', 'Người liên hệ', 'Điện thoại', 'Email', 'Địa chỉ', 'Mã số thuế', 'Trạng thái', 'Ghi chú'],
    ...suppliers.map(supplier => [
      supplier.code, supplier.name, supplier.contactName, supplier.phone, supplier.email,
      supplier.address, supplier.taxCode, statusLabels[supplier.status], supplier.note,
    ]),
  ];
  const csv = rows.map(row => row.map(value => {
    const text = value ?? '';
    const safe = /^(?:[\s\uFEFF]*[=+@-]|[\t\r\n])/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'nha-cung-cap.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function SuppliersView() {
  const { userId, isAdmin, hasPermission } = useAuthUser();
  const canRead = isAdmin || hasPermission('SUPPLIER_READ');
  const canManage = isAdmin || hasPermission('SUPPLIER_MANAGE');
  const queryClient = useQueryClient();
  const queryKey = ['admin-suppliers', userId];
  const suppliers = useQuery({
    queryKey,
    queryFn: ({ signal }) => adminSupplierService.getAll(signal),
    enabled: canRead,
  });
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<SupplierStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [action, setAction] = useState<SupplierDialogAction | null>(null);
  const [notice, setNotice] = useState('');

  if (!canRead) return <p className="text-sm text-stone-600">Bạn không có quyền xem danh sách nhà cung cấp.</p>;

  const data = suppliers.data ?? [];
  const activeCount = data.filter(supplier => supplier.status === 'ACTIVE').length;
  const tokens = normalize(keyword).trim().split(/\s+/).filter(Boolean);
  const filtered = data.filter(supplier => {
    const haystack = normalize([supplier.code, supplier.name, supplier.contactName, supplier.phone, supplier.email, supplier.taxCode].join(' '));
    return (status === 'all' || supplier.status === status) && tokens.every(token => haystack.includes(token));
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const shown = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleSaved(saved: Supplier | null) {
    if (!action) return;
    const targetId = action.mode === 'create' ? saved?.id : action.supplier.id;
    queryClient.setQueryData<Supplier[]>(queryKey, previous => {
      const updated = (previous ?? []).filter(supplier => supplier.id !== targetId);
      if (saved) updated.push(saved);
      return updated.sort((a, b) => a.name.localeCompare(b.name, 'vi') || a.id - b.id);
    });
    void queryClient.invalidateQueries({ queryKey, exact: true });
    setNotice(action.mode === 'delete' ? 'Đã xóa nhà cung cấp.' : 'Đã lưu nhà cung cấp.');
    setAction(null);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-[#0f1f3d]">
      <header>
        <p className="text-[11px] uppercase tracking-wider text-stone-500">Admin / Kho &amp; cung ứng</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <AdminPageTitle section="Nhà cung cấp">Quản lý nhà cung cấp</AdminPageTitle>
            <p data-admin-description>Quản lý thông tin liên hệ và trạng thái của nhà cung cấp.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => exportCsv(filtered)} disabled={!filtered.length || suppliers.isError} className={button}>
              <Download size={16} aria-hidden="true" /> Xuất file (CSV)
            </button>
            {canManage && <button type="button" onClick={() => setAction({ mode: 'create' })}
              className="inline-flex items-center gap-2 rounded-md bg-[#e6b457] px-4 py-2 text-xs font-semibold hover:bg-[#efc476]">
              <Plus size={17} aria-hidden="true" /> Thêm nhà cung cấp
            </button>}
          </div>
        </div>
      </header>
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {suppliers.isSuccess && (
        <dl className="grid gap-3 sm:grid-cols-3">
          {([['Tổng nhà cung cấp', data.length], ['Đang hoạt động', activeCount], ['Ngừng hoạt động', data.length - activeCount]] as const).map(([label, count]) => (
            <div key={label} className="rounded-xl border border-stone-200 bg-white p-4">
              <dt className="text-xs font-semibold text-stone-600">{label}</dt>
              <dd className="mt-2 font-display text-2xl">{count}</dd>
            </div>
          ))}
        </dl>
      )}
      <AdminFilterPanel className={ADMIN_FILTER_ROW}>
        <AdminFilterSearch>
          <input aria-label="Tìm nhà cung cấp" className={ADMIN_FILTER_INPUT} value={keyword}
            placeholder="Tìm theo mã, tên hoặc thông tin liên hệ"
            onChange={event => { setKeyword(event.target.value); setPage(1); }} />
        </AdminFilterSearch>
        <select aria-label="Lọc theo trạng thái" value={status}
          className={ADMIN_FILTER_FIELD}
          onChange={event => { setStatus(event.target.value as SupplierStatus | 'all'); setPage(1); }}>
          <option value="all">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang hoạt động</option>
          <option value="INACTIVE">Ngừng hoạt động</option>
        </select>
        <AdminFilterReset onClick={() => { setKeyword(''); setStatus('all'); setPage(1); }} />
      </AdminFilterPanel>

      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
        {suppliers.isPending ? <p role="status" className="p-5 text-sm text-stone-600">Đang tải nhà cung cấp…</p>
          : suppliers.isError ? <div role="alert" className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm text-red-700">
            <span>{suppliers.error.message}</span>
            <button type="button" className={button} onClick={() => void suppliers.refetch()}>Thử lại</button>
          </div> : shown.length === 0 ? <p className="p-5 text-sm text-stone-600">
            {data.length ? 'Không tìm thấy nhà cung cấp phù hợp.' : 'Chưa có nhà cung cấp.'}
          </p> : (
            <table className="block w-full table-fixed text-left text-sm lg:table">
              <colgroup className="hidden lg:table-column-group">
                <col className="w-[27%]" /><col className="w-[26%]" />
                <col className={canManage ? 'w-[22%]' : 'w-[26%]'} />
                <col className={canManage ? 'w-[15%]' : 'w-[21%]'} />
                {canManage && <col className="w-[10%]" />}
              </colgroup>
              <thead className="sr-only bg-[#f6f2e9] text-xs text-stone-700 lg:not-sr-only lg:table-header-group">
                <tr>
                  {['Nhà cung cấp', 'Liên hệ', 'Địa chỉ / Mã số thuế', 'Trạng thái', ...(canManage ? ['Thao tác'] : [])].map(heading => (
                    <th key={heading} scope="col" className="px-3 py-3 font-semibold">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="block divide-y divide-stone-200 lg:table-row-group">
                {shown.map(supplier => (
                  <tr key={supplier.id} className="grid grid-cols-2 gap-3 p-4 hover:bg-[#fdfcf9] lg:table-row lg:p-0">
                    <th scope="row" className="col-span-2 min-w-0 [overflow-wrap:anywhere] lg:px-3 lg:py-4">
                      {supplier.name}<span className="mt-1 block text-xs font-normal text-stone-600">{supplier.code}</span>
                    </th>
                    <td className="min-w-0 [overflow-wrap:anywhere] lg:px-3 lg:py-4">
                      {supplier.contactName || '—'}
                      {supplier.phone && <span className="block text-xs text-stone-600">{supplier.phone}</span>}
                      {supplier.email && <span className="block text-xs text-stone-600">{supplier.email}</span>}
                    </td>
                    <td className="min-w-0 [overflow-wrap:anywhere] lg:px-3 lg:py-4">
                      {supplier.address || '—'}
                      {supplier.taxCode && <span className="block text-xs text-stone-600">MST {supplier.taxCode}</span>}
                    </td>
                    <td className="lg:px-3 lg:py-4">
                      <span className={'inline-block rounded-md px-2 py-1 text-xs font-semibold ' +
                        (supplier.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-700')}>
                        {statusLabels[supplier.status]}
                      </span>
                    </td>
                    {canManage && <td className="lg:px-3 lg:py-4">
                      <div className="flex flex-wrap gap-1">
                        <button type="button" onClick={() => setAction({ mode: 'edit', supplier })}
                          aria-label={'Sửa ' + supplier.name} title="Sửa" className="rounded-md p-2 hover:bg-[#f6f2e9]">
                          <Pencil size={16} aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => setAction({ mode: 'delete', supplier })}
                          aria-label={'Xóa ' + supplier.name} title="Xóa" className="rounded-md p-2 text-red-700 hover:bg-red-50">
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        {filtered.length > 0 && !suppliers.isError && (
          <div data-admin-pagination className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 px-4 py-3 text-xs text-stone-600">
            <span>{filtered.length} nhà cung cấp · Trang {currentPage}/{pageCount}</span>
            {pageCount > 1 && <div className="flex gap-2">
              <button type="button" className={button} disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Trước</button>
              <button type="button" className={button} disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Sau</button>
            </div>}
          </div>
        )}
      </section>
      {action && canManage && <SupplierDialog action={action} onClose={() => setAction(null)} onSaved={handleSaved} />}
    </div>
  );
}
