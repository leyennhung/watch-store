'use client';

import { useEffect, useRef, useState } from 'react';
import { Truck, X, LoaderCircle, AlertCircle } from 'lucide-react';
import type { ShipmentCreateRequest, ShipmentRequiredNote } from '../../types/shipment.type';
import { SHIPMENT_REQUIRED_NOTES } from '../../utils/shipment-status';

type Props = {
  orderCode: string;
  totalQuantity: number;
  codAmount: number;
  canCreate: boolean;
  isSubmitting: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: (payload: ShipmentCreateRequest) => void;
};

const MAX_NOTE_LENGTH = 500;

// Định dạng số tiền vận chuyển theo đơn vị VND.
function formatPrice(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency', currency: 'VND',
  }).format(value);
}

// Hộp thoại xác nhận thông tin trước khi tạo vận đơn GHN.
export default function AdminShipmentCreateDialog({
  orderCode, totalQuantity, codAmount, canCreate,
  isSubmitting, error, onClose, onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [requiredNote, setRequiredNote] = useState<ShipmentRequiredNote>('CHOXEMHANGKHONGTHU');
  const [note, setNote] = useState('');

  // Mở hộp thoại native để hỗ trợ quản lý focus và bàn phím.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  // Kiểm tra và gửi request tạo vận đơn.
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canCreate || isSubmitting || note.length > MAX_NOTE_LENGTH) return;

    onConfirm({ requiredNote, note: note.trim() || null });
  }

  // Đóng hộp thoại khi không có thao tác đang thực hiện.
  function handleClose() {
    if (!isSubmitting) onClose();
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="create-shipment-title"
      onCancel={event => { event.preventDefault(); handleClose(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border-0 bg-white p-0 shadow-xl backdrop:bg-black/40">

      <form onSubmit={handleSubmit} className="space-y-5 p-5">
        {/* Tiêu đề hộp thoại */}
        <header className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#f6f2e9] text-[#9a7b3c]">
            <Truck size={23} strokeWidth={1.6} />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Giao hàng nhanh</p>
            <h3 id="create-shipment-title" className="font-display text-xl text-[#0f1f3d]">Tạo vận đơn GHN</h3>
          </div>
          <button type="button" onClick={handleClose} disabled={isSubmitting}
            aria-label="Đóng hộp thoại" className="text-stone-400 hover:text-stone-700 disabled:opacity-50">
            <X size={20} />
          </button>
        </header>

        {/* Thông tin đơn hàng và tiền thu hộ dự kiến */}
        <dl className="space-y-3 rounded-lg bg-[#f6f2e9] p-4 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-stone-500">Mã đơn hàng</dt>
            <dd className="break-all font-semibold text-[#0f1f3d]">#{orderCode}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-stone-500">Số lượng sản phẩm</dt>
            <dd className="font-medium">{totalQuantity} chiếc</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-[#e5dfd3] pt-3">
            <dt className="text-stone-600">Tiền thu hộ dự kiến</dt>
            <dd className="font-semibold text-[#0f1f3d]">{formatPrice(codAmount)}</dd>
          </div>
        </dl>

        {/* Chính sách kiểm tra hàng */}
        <div>
          <label htmlFor="shipment-required-note" className="mb-2 block text-xs font-semibold text-[#0f1f3d]">
            Chính sách kiểm tra hàng
          </label>
          <select id="shipment-required-note" value={requiredNote} disabled={isSubmitting}
            onChange={event => setRequiredNote(event.target.value as ShipmentRequiredNote)}
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-xs outline-none focus:border-[#9a7b3c]">
            {SHIPMENT_REQUIRED_NOTES.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        {/* Ghi chú gửi cho đơn vị vận chuyển */}
        <div>
          <label htmlFor="shipment-note" className="mb-2 block text-xs font-semibold text-[#0f1f3d]">
            Ghi chú vận chuyển
          </label>
          <textarea id="shipment-note" value={note} maxLength={MAX_NOTE_LENGTH}
            disabled={isSubmitting} onChange={event => setNote(event.target.value)}
            placeholder="Đồng hồ, vui lòng vận chuyển cẩn thận..."
            rows={3} className="w-full resize-y rounded-md border border-stone-300 p-3 text-xs outline-none focus:border-[#9a7b3c]" />
          <p className="mt-1 text-right text-[10px] text-stone-400">{note.length}/{MAX_NOTE_LENGTH}</p>
        </div>

        {/* Giải thích thông tin được Backend tự động tính toán */}
        <p className="rounded-md bg-stone-50 p-3 text-[11px] leading-relaxed text-stone-500">
          Hệ thống sẽ tự động tính toán kích thước kiện hàng, trọng lượng, giá trị bảo hiểm và tiền thu hộ.
          Tạo vận đơn không làm thay đổi tồn kho hoặc trạng thái đơn hàng.
        </p>

        {!canCreate && (
          <p role="alert" className="rounded-md bg-amber-50 p-3 text-xs text-amber-700">
            Đơn hàng không còn đủ điều kiện tạo vận đơn. Vui lòng kiểm tra lại.
          </p>
        )}

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-md bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle size={15} className="shrink-0" /> {error}
          </p>
        )}

        {/* Các thao tác xác nhận */}
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={handleClose} disabled={isSubmitting}
            className="h-10 rounded-md border border-stone-300 text-xs font-semibold text-stone-600 disabled:opacity-50">
            Quay lại
          </button>
          <button type="submit" disabled={!canCreate || isSubmitting}
            className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#1b3052] disabled:opacity-50">
            {isSubmitting && <LoaderCircle size={15} className="animate-spin" />}
            {isSubmitting ? 'Đang tạo vận đơn...' : 'Tạo vận đơn'}
          </button>
        </div>
      </form>
    </dialog>
  );
}