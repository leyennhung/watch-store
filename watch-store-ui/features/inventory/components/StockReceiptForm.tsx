'use client';

import { useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, X } from 'lucide-react';
import { adminInventoryService } from '../services/admin-inventory.service';
import { useAuthUser } from '@/features/auth/hooks/useAuthUser';
import { ReceiptHeader, formatVnd } from './StockReceiptViews';
import type { InventoryVariant } from '../types/inventory-admin.type';

type ReceiptLine = { variant: InventoryVariant; serials: string; unitCost: string; quantity: string };
const PAGE_SIZE = 15;
const base = 'w-full rounded-md border border-stone-300 text-sm font-normal text-[#0f1f3d] placeholder:text-stone-400 focus-visible:outline-[#9a7b3c]';
const fieldClass = base + ' h-10 bg-white px-3';
const areaClass = base + ' bg-white p-3';
const readOnlyClass = base + ' flex min-h-10 items-center bg-[#f7f5f0] px-3 py-2';
const card = 'space-y-4 rounded-xl border border-stone-200 bg-white p-4 sm:p-6';
const labelClass = 'space-y-1.5 text-sm font-semibold';
const btnClass = 'rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#f7f5f0]';
const HEADINGS = ['STT', 'Sản phẩm / Phiên bản', 'SL nhập', 'Đơn giá nhập (₫)', 'Serial', 'Thành tiền', ''];

function parseSerials(value: string) {
  return value.split(/[,;\r\n]+/).map(serial => serial.trim()).filter(Boolean);
}

function ReadOnly({ label, children }: { label: string; children: ReactNode }) {
  return <div className={labelClass}>{label}<p className={readOnlyClass}>{children}</p></div>;
}

export default function StockReceiptForm({ initialProductId }: { initialProductId: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, userId, isAdmin, hasPermission } = useAuthUser();
  const allowed = isAdmin || hasPermission('INVENTORY_MANAGE');
  const sending = useRef(false);
  const [productId, setProductId] = useState(initialProductId);
  const [page, setPage] = useState(0);
  const [variantPage, setVariantPage] = useState(0);
  const [search, setSearch] = useState('');
  const [variantId, setVariantId] = useState(0);
  const [lines, setLines] = useState<ReceiptLine[]>([]);
  const [note, setNote] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [pickerOpen, setPickerOpen] = useState(initialProductId > 0);
  const [reference, setReference] = useState('');

  const suppliers = useQuery({
    enabled: allowed,
    queryKey: ['stock-receipt-suppliers', userId],
    queryFn: ({ signal }) => adminInventoryService.getReceiptSuppliers(signal),
  });
  const supplierOptions = suppliers.data ?? [];
  const selectedSupplier = supplierOptions.find(supplier => String(supplier.id) === supplierId);

  const products = useQuery({
    enabled: allowed,
    queryKey: ['stock-receipt-products', page, search.trim()],
    queryFn: () => adminInventoryService.getProducts({ page, keyword: search.trim(), size: PAGE_SIZE }),
  });
  const variants = useQuery({
    queryKey: ['stock-receipt-variants', productId, variantPage],
    queryFn: () => adminInventoryService.getProductVariants(productId, { page: variantPage, size: PAGE_SIZE }),
    enabled: allowed && productId > 0,
  });
  const receipt = useMutation({ mutationFn: adminInventoryService.receiveStock, retry: false });

  const currentProducts = products.data?.data ?? [];
  const currentVariants = variants.data?.data ?? [];
  const selectedVariant = currentVariants.find(variant => variant.variantId === variantId);
  const payload = lines.map(line => ({
    variantId: line.variant.variantId,
    serialNumbers: parseSerials(line.serials),
    unitCost: line.unitCost === '' ? undefined : Number(line.unitCost),
  }));
  const serials = payload.flatMap(line => line.serialNumbers);
  const duplicates = new Set(serials.map(serial => serial.toUpperCase())).size !== serials.length;
  const invalidLength = serials.some(serial => serial.length > 100);
  const total = lines.reduce((sum, line) => sum + Number(line.unitCost) * Number(line.quantity), 0);
  const expectedQuantity = lines.reduce((sum, line) => sum + Number(line.quantity), 0);
  const serialsMatch = lines.every(line => /^[1-9]\d*$/.test(line.quantity)
    && Number(line.quantity) === parseSerials(line.serials).length);
  const validCost = lines.every(line => line.unitCost === '' || /^\d{1,13}$/.test(line.unitCost));
  const canSubmit = lines.length > 0 && serialsMatch && !duplicates && !invalidLength && validCost
    && (!supplierId || !!selectedSupplier);

  function updateLine(variantId: number, fields: Partial<Omit<ReceiptLine, 'variant'>>) {
    setLines(current => current.map(line => line.variant.variantId === variantId ? { ...line, ...fields } : line));
  }
  function resetProduct() {
    setProductId(0);
    setVariantPage(0);
    setVariantId(0);
  }

  if (!allowed) return <p>Bạn không có quyền lập phiếu nhập kho.</p>;

  return (
    <div className="mx-auto max-w-5xl space-y-5 rounded-xl bg-[#f7f5f0] p-4 font-sans text-stone-800 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <ReceiptHeader title="Tạo phiếu nhập kho" description="Ghi nhận hàng hóa và số serial nhập vào kho." />
        {/* <span className="rounded bg-[#f4efe4] px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#8a6a2d]">Bản nháp</span> */}
      </div>
      <form className="space-y-4" onSubmit={event => {
        event.preventDefault();
        if (!canSubmit || sending.current) return;
        sending.current = true;
        receipt.mutate({
          supplierId: selectedSupplier?.id,
          reference: reference.trim() || undefined,
          note: note.trim() || undefined,
          variants: payload,
        }, {
          onSuccess: saved => {
            queryClient.setQueryData(['stock-receipt', String(saved.id)], saved);
            void queryClient.invalidateQueries({ queryKey: ['stock-receipts'] });
            router.replace(`/admin/inventory/receipts/${saved.id}?created=1`);
          },
          onSettled: () => { sending.current = false; },
        });
      }}>
        <fieldset disabled={receipt.isPending} className="min-w-0 space-y-4">
          {/* 01. Thông tin phiếu nhập */}
          <section className={card}>
            <h2 className="font-display text-xl text-[#0f1f3d]">01. Thông tin phiếu nhập</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ReadOnly label="Mã phiếu nhập">Cấp khi xác nhận</ReadOnly>
              <ReadOnly label="Ngày nhập kho">Ghi khi xác nhận</ReadOnly>
              {/* <ReadOnly label="Loại nhập kho">Nhập từ nhà cung cấp</ReadOnly> */}
              <div className="min-w-0">
                <label className={labelClass}>Nhà cung cấp
                  <select value={supplierId} onChange={event => setSupplierId(event.target.value)}
                    disabled={suppliers.isPending || suppliers.isError} className={fieldClass}>
                    <option value="">{suppliers.isPending ? 'Đang tải nhà cung cấp…' : 'Chọn nhà cung cấp'}</option>
                    {supplierId && !selectedSupplier && <option value={supplierId}>Nhà cung cấp không còn khả dụng</option>}
                    {supplierOptions.map(supplier => (
                      <option key={supplier.id} value={supplier.id}>{supplier.code} · {supplier.name}</option>
                    ))}
                  </select>
                </label>
                {suppliers.isError ? (
                  <p role="alert" className="mt-1 text-xs text-red-700">Không tải được danh sách.{' '}
                    <button type="button" className="underline" onClick={() => void suppliers.refetch()}>Thử lại</button>
                  </p>
                ) : suppliers.isSuccess && supplierOptions.length === 0 && (
                  <p className="mt-1 text-xs text-stone-600">Chưa có nhà cung cấp đang hoạt động.</p>
                )}
              </div>
              <ReadOnly label="Kho nhập">Kho tổng</ReadOnly>
              <label className={labelClass}>Số hóa đơn / chứng từ
                <input value={reference} maxLength={100} onChange={event => setReference(event.target.value)}
                  placeholder="Nhập số chứng từ" className={fieldClass} />
              </label>
              <ReadOnly label="Người lập phiếu">{user?.fullName || '—'}</ReadOnly>
            </div>
          </section>

          {/* 02. Danh sách sản phẩm nhập */}
          <section className={card}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl text-[#0f1f3d]">02. Danh sách sản phẩm nhập</h2>
              <button type="button" aria-expanded={pickerOpen} onClick={() => setPickerOpen(open => !open)} className={btnClass}>
                {pickerOpen ? 'Đóng bộ chọn' : '+ Thêm sản phẩm'}
              </button>
            </div>
            {pickerOpen && (
              <div className="space-y-3 rounded-lg bg-[#f7f5f0] p-3">
                <div className="flex flex-wrap items-end gap-3">
                  <label className={labelClass + " min-w-36 flex-1"}>Tìm sản phẩm
                    <input value={search} placeholder="Tên sản phẩm" className={fieldClass}
                      onChange={event => { setSearch(event.target.value); setPage(0); resetProduct(); }} />
                  </label>
                  <label className={labelClass + " min-w-40 flex-[1.4]"}>Sản phẩm
                    <select value={productId} className={fieldClass}
                      onChange={event => { setProductId(Number(event.target.value)); setVariantId(0); setVariantPage(0); }}>
                      <option value={0}>Chọn sản phẩm</option>
                      {productId > 0 && !currentProducts.some(product => product.id === productId) && (
                        <option value={productId}>Sản phẩm #{productId}</option>
                      )}
                      {currentProducts.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}
                    </select>
                  </label>
                  {!!products.data && products.data.totalPages > 1 && (
                    <div className="flex h-10 shrink-0 items-center">
                    <PageButtons page={page} pages={products.data.totalPages} onChange={next => { setPage(next); resetProduct(); }} />
                    </div>
                  )}
                </div>
                {products.isError && <p role="alert" className="text-xs text-red-700">Không tải được sản phẩm.</p>}
                {products.isFetching && <p role="status" className="text-xs text-stone-600">Đang tải sản phẩm…</p>}
                {productId > 0 && (
                  <div className="space-y-2 rounded-lg bg-[#faf8f3] p-3">
                    <label className={'block ' + labelClass}>Phiên bản / SKU
                      <select value={variantId} onChange={event => setVariantId(Number(event.target.value))}
                        disabled={variants.isFetching} className={fieldClass}>
                        <option value={0}>{variants.isFetching ? 'Đang tải phiên bản…' : 'Chọn phiên bản'}</option>
                        {currentVariants.map(variant => (
                          <option key={variant.variantId} value={variant.variantId}
                            disabled={lines.some(line => line.variant.variantId === variant.variantId)}>
                            {variant.sku} · {variant.variantName}
                          </option>
                        ))}
                      </select>
                    </label>
                    {variants.isError && <p role="alert" className="text-xs text-red-700">Không tải được phiên bản.</p>}
                    {!!variants.data && variants.data.totalPages > 1 && (
                      <PageButtons page={variantPage} pages={variants.data.totalPages}
                        onChange={next => { setVariantPage(next); setVariantId(0); }} />
                    )}
                    <button type="button" disabled={!selectedVariant || variants.isFetching}
                      className="rounded-md bg-[#0f1f3d] px-3 py-2 text-xs font-semibold text-white hover:bg-[#16305c] disabled:opacity-50"
                      onClick={() => {
                        if (!selectedVariant || lines.some(line => line.variant.variantId === selectedVariant.variantId)) return;
                        setLines(current => [...current, { variant: selectedVariant, serials: '', unitCost: '', quantity: '1' }]);
                        setVariantId(0);
                      }}>
                      Thêm phiên bản
                    </button>
                  </div>
                )}
              </div>
            )}
            {lines.length ? (
              <div data-admin-table-container className="min-w-0 w-full">
                <table data-admin-fit-table className="w-full text-left text-sm">
                  <thead className="bg-[#f7f5f0] text-[11px] font-semibold uppercase tracking-wide text-stone-600">
                    <tr>
                      {HEADINGS.map(heading => (
                        <th key={heading} scope="col" className="px-3 py-3 font-semibold">
                          {heading || <span className="sr-only">Thao tác</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 border-b border-stone-200">
                    {lines.map(({ variant, quantity, unitCost, serials: serialText }, index) => {
                      const count = parseSerials(serialText).length;
                      return (
                        <tr key={variant.variantId}>
                          <td data-admin-cell="Thứ tự" className="px-3 py-4">{index + 1}</td>
                          <th data-admin-cell="Sản phẩm / phiên bản" scope="row" className="px-3 py-4 font-semibold">{variant.variantName}
                            <span className="mt-1 block text-xs font-normal text-stone-600">SKU: {variant.sku}</span>
                          </th>
                          <td data-admin-cell="SL nhập" className="w-20 px-3 py-4">
                            <input type="number" min={1} step={1} value={quantity} className={fieldClass}
                              aria-label={'Số lượng nhập cho ' + variant.sku}
                              onChange={event => updateLine(variant.variantId, { quantity: event.target.value })} />
                          </td>
                          <td data-admin-cell="Đơn giá nhập" className="w-36 px-3 py-4">
                            <input type="number" min={0} max={9999999999999} step={1} value={unitCost}
                              placeholder="Nhập giá" className={fieldClass} aria-label={'Đơn giá nhập cho ' + variant.sku}
                              onChange={event => updateLine(variant.variantId, { unitCost: event.target.value })} />
                          </td>
                          <td data-admin-cell="Serial" className="px-3 py-4">
                            <a href={'#serial-' + variant.variantId}
                              className={'inline-block whitespace-nowrap rounded-md border border-stone-300 px-3 py-2.5 text-xs font-semibold '
                                + (count === Number(quantity) ? 'text-emerald-700' : 'text-amber-700')}>
                              {count}/{quantity || 0} serial
                            </a>
                          </td>
                          <td data-admin-cell="Thành tiền" className="whitespace-nowrap px-3 py-4 font-semibold">
                            {unitCost ? formatVnd(Number(unitCost) * Number(quantity)) : '—'}
                          </td>
                          <td data-admin-cell="Thao tác" className="px-2 py-4">
                            <button type="button" aria-label={'Bỏ ' + variant.sku}
                              className="grid size-9 place-items-center rounded-md border border-stone-300 text-red-700 hover:bg-red-50"
                              onClick={() => setLines(current => current.filter(item => item.variant.variantId !== variant.variantId))}>
                              <X size={12} strokeWidth={3} aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="pt-3 text-xs text-stone-600">Đơn giá nhập là giá vốn của từng chiếc đồng hồ, không phải giá bán.</p>
              </div>
            ) : <p className="rounded-lg border border-dashed border-stone-300 p-4 text-sm text-stone-600">Chọn phiên bản để thêm vào phiếu.</p>}
          </section>

          {/* 03. Quản lý số serial */}
          {lines.length > 0 && (
            <section className={card}>
              <h2 className="font-display text-xl text-[#0f1f3d]">03. Quản lý số serial</h2>
              {lines.map(line => {
                const quantity = Number(line.quantity);
                const entries = line.serials.split(/\r?\n/);
                const fields = Number.isInteger(quantity) && quantity > 0 && quantity <= 30
                  && entries.length <= quantity && !/[,;]/.test(line.serials);
                return (
                  <div key={line.variant.variantId} id={'serial-' + line.variant.variantId} className="scroll-mt-6 space-y-3">
                    <div className="rounded-md bg-[#f7f5f0] p-4 text-sm">
                      <p className="font-semibold">{line.variant.variantName}</p>
                      <p className="mt-1 text-xs text-stone-600">SKU: {line.variant.sku}</p>
                    </div>
                    <p className="text-xs text-stone-600">
                      {fields ? `Nhập chính xác ${quantity} số serial tương ứng với số lượng nhập.` : 'Nhập hoặc dán danh sách serial, mỗi dòng một serial.'}
                    </p>
                    {fields ? Array.from({ length: quantity }, (_, index) => (
                      <label key={index} className="flex items-center gap-3 text-sm text-stone-600">
                        <span className="w-6">{String(index + 1).padStart(2, '0')}</span>
                        <input value={entries[index] ?? ''} maxLength={100} className={fieldClass}
                          aria-label={'Serial ' + (index + 1) + ' cho ' + line.variant.sku} placeholder="Nhập số serial"
                          onChange={event => {
                            const next = Array.from({ length: quantity }, (_, slot) => slot === index ? event.target.value : entries[slot] ?? '');
                            updateLine(line.variant.variantId, { serials: next.join('\n') });
                          }}
                          onPaste={event => {
                            const pasted = parseSerials(event.clipboardData.getData('text'));
                            if (pasted.length < 2) return;
                            event.preventDefault();
                            const next = [...entries];
                            pasted.forEach((serial, offset) => { next[index + offset] = serial; });
                            updateLine(line.variant.variantId, { serials: next.join('\n') });
                          }} />
                        <span className="w-4 text-emerald-700" aria-hidden="true">{entries[index]?.trim() ? '✓' : ''}</span>
                      </label>
                    )) : (
                      <textarea value={line.serials} rows={4} className={areaClass} aria-label={'Serial cho ' + line.variant.sku}
                        placeholder="Nhập hoặc dán danh sách serial"
                        onChange={event => updateLine(line.variant.variantId, { serials: event.target.value })} />
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {/* 04. Ghi chú */}
          <label className={'block ' + card}>
            <span className="block font-display text-xl text-[#0f1f3d]">04. Ghi chú và chứng từ</span>
            <textarea rows={3} value={note} maxLength={255} onChange={event => setNote(event.target.value)} className={areaClass}
              placeholder="Tình trạng hàng hóa, phụ kiện đi kèm, ghi chú nhập kho…" />
          </label>
        </fieldset>

        {/* Tổng hợp */}
        <section className="flex flex-wrap justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:p-6">
          <div>
            <h2 className="font-display text-xl text-[#0f1f3d]">Tổng hợp phiếu nhập</h2>
            <dl className="mt-4 space-y-2.5 text-xs text-stone-600">
              {[['Tổng số dòng sản phẩm', lines.length], ['Tổng số lượng nhập', `${expectedQuantity} chiếc`],
                ['Serial đã khai báo', `${serials.length} / ${expectedQuantity}`]].map(([term, value]) => (
                <div key={term} className="flex gap-1"><dt>{term}:</dt><dd className="font-semibold text-[#0f1f3d]">{value}</dd></div>
              ))}
            </dl>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-stone-600">Tổng giá trị nhập kho</p>
            <p className="mt-3 font-display text-3xl font-semibold tabular-nums text-[#0f1f3d]">{formatVnd(total)}</p>
            <p className="mt-3 text-xs text-stone-600">Đơn vị tiền tệ: VND</p>
          </div>
        </section>

        {lines.length > 0 && !serialsMatch && <p className="text-sm text-amber-800">Số serial cần khớp số lượng của từng SKU.</p>}
        {!validCost && <p role="alert" className="text-sm text-red-700">Đơn giá cần là số nguyên từ 0 đến 9.999.999.999.999 ₫.</p>}
        {duplicates && <p role="alert" className="text-sm text-red-700">Có serial bị trùng trong lần nhập này.</p>}
        {invalidLength && <p role="alert" className="text-sm text-red-700">Serial tối đa 100 ký tự.</p>}
        {receipt.isError && <p role="alert" className="text-sm text-red-700">{receipt.error.message}</p>}

        <div className="flex flex-wrap justify-end gap-2">
          {!receipt.isPending && <Link href="/admin/inventory" className={btnClass}>Hủy thay đổi</Link>}
          <button type="submit" disabled={!canSubmit || receipt.isPending}
            className="flex items-center gap-2 rounded-md bg-[#e3bd70] px-4 py-2.5 text-sm font-semibold text-[#0f1f3d] hover:bg-[#f4d69f] disabled:opacity-50">
            <Check size={16} aria-hidden="true" />
            {receipt.isPending ? 'Đang nhập kho…' : 'Xác nhận nhập kho'}
          </button>
        </div>
      </form>
    </div>
  );
}

function PageButtons({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  const cls = 'rounded border border-stone-300 bg-white px-2 py-1 disabled:opacity-40';
  return (
    <div className="flex items-center gap-3 text-xs text-stone-600">
      <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)} className={cls}>Trước</button>
      <span>{page + 1} / {pages}</span>
      <button type="button" disabled={page + 1 >= pages} onClick={() => onChange(page + 1)} className={cls}>Sau</button>
    </div>
  );
}
