'use client';

import { useEffect, useRef, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { adminSupplierService } from '../services/admin-supplier.service';
import type { Supplier, SupplierRequest, SupplierStatus } from '../types/supplier.type';

export type SupplierDialogAction =
  | { mode: 'create' }
  | { mode: 'edit' | 'delete'; supplier: Supplier };

const inputClass = 'w-full rounded-md bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#9a7b3c]';
const labelClass = 'block space-y-1.5 text-xs font-semibold text-stone-700';
const fields = [
  { name: 'code', label: 'Mã nhà cung cấp', limit: 50, required: true },
  { name: 'name', label: 'Tên nhà cung cấp', limit: 255, required: true },
  { name: 'contactName', label: 'Người liên hệ', limit: 150 },
  { name: 'phone', label: 'Điện thoại', limit: 30, type: 'tel' },
  { name: 'email', label: 'Email', limit: 255, type: 'email' },
  { name: 'taxCode', label: 'Mã số thuế', limit: 50 },
] as const;

export default function SupplierDialog({ action, onClose, onSaved }: {
  action: SupplierDialogAction;
  onClose: () => void;
  onSaved: (saved: Supplier | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const supplier = action.mode === 'create' ? undefined : action.supplier;
  const deleting = action.mode === 'delete';
  const mutation = useMutation({
    mutationFn: async (request: SupplierRequest) => {
      if (action.mode === 'delete') {
        await adminSupplierService.delete(action.supplier.id);
        return null;
      }
      return action.mode === 'create'
        ? adminSupplierService.create(request)
        : adminSupplierService.update(action.supplier.id, request);
    },
    retry: false,
    onSuccess: onSaved,
    onSettled: () => { submitting.current = false; },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const fields = new FormData(event.currentTarget);
    const read = (name: string) => String(fields.get(name) ?? '').trim();
    submitting.current = true;
    mutation.mutate({
      code: read('code'),
      name: read('name'),
      contactName: read('contactName') || null,
      phone: read('phone') || null,
      email: read('email') || null,
      address: read('address') || null,
      taxCode: read('taxCode') || null,
      note: read('note') || null,
      status: (read('status') || 'ACTIVE') as SupplierStatus,
    });
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="supplier-dialog-title"
      onCancel={event => { event.preventDefault(); if (!submitting.current) onClose(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-stone-200 bg-white p-0 text-[#0f1f3d] shadow-xl backdrop:bg-[#0f1f3d]/55">
      <header className="flex items-center justify-between gap-4 bg-[#0f1f3d] px-5 py-4 text-white">
        <h2 id="supplier-dialog-title" className="font-display text-xl">
          {deleting ? 'Xóa nhà cung cấp' : action.mode === 'edit' ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp'}
        </h2>
        <button type="button" aria-label="Đóng" onClick={onClose} disabled={mutation.isPending} className="rounded p-1.5 hover:bg-white/15">
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <form className="space-y-5 p-5" onSubmit={submit}>
        {deleting ? <p className="text-sm text-stone-700">Xóa nhà cung cấp <strong>{supplier?.name}</strong>?</p> : (
          <fieldset disabled={mutation.isPending} className="grid min-w-0 gap-4 sm:grid-cols-2">
            {fields.map(field => (
              <label key={field.name} className={labelClass}>{field.label}{'required' in field ? ' *' : ''}
                <input name={field.name} type={'type' in field ? field.type : 'text'} maxLength={field.limit}
                  required={'required' in field} defaultValue={supplier?.[field.name] ?? ''} className={inputClass} />
              </label>
            ))}
            <label className={labelClass}>Trạng thái
              <select name="status" defaultValue={supplier?.status ?? 'ACTIVE'} className={inputClass}>
                <option value="ACTIVE">Đang hoạt động</option>
                <option value="INACTIVE">Ngừng hoạt động</option>
              </select>
            </label>
            <label className={labelClass + ' sm:col-span-2'}>Địa chỉ
              <input name="address" maxLength={500} defaultValue={supplier?.address ?? ''} className={inputClass} />
            </label>
            <label className={labelClass + ' sm:col-span-2'}>Ghi chú
              <textarea name="note" rows={3} maxLength={10000} defaultValue={supplier?.note ?? ''} className={inputClass} />
            </label>
          </fieldset>
        )}
        {mutation.isError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{mutation.error.message}</p>}
        <div className="flex justify-end gap-2 border-t border-stone-200 pt-4">
          <button type="button" onClick={onClose} disabled={mutation.isPending}
            className="rounded-md border border-stone-300 px-4 py-2 text-sm hover:bg-stone-50 disabled:opacity-50">Hủy</button>
          <button type="submit" disabled={mutation.isPending}
            className={'rounded-md px-4 py-2 text-sm font-semibold disabled:opacity-50 ' +
              (deleting ? 'bg-red-700 text-white hover:bg-red-800' : 'bg-[#e6b457] hover:bg-[#efc476]')}>
            {mutation.isPending ? 'Đang xử lý…' : deleting ? 'Xác nhận xóa' : 'Lưu nhà cung cấp'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
