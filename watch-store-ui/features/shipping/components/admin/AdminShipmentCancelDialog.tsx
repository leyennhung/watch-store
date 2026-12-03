'use client';

import { useEffect, useRef } from 'react';
import { CircleX, LoaderCircle, AlertTriangle } from 'lucide-react';
import type { ShipmentActionResponse } from '../../types/shipment.type';

type Props = {
  shipment: ShipmentActionResponse;
  canCancel: boolean;
  isSubmitting: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
};

// Hộp thoại xác nhận hủy vận đơn trước khi bàn giao hàng.
export default function AdminShipmentCancelDialog({
  shipment, canCancel, isSubmitting, error, onClose, onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Mở hộp thoại và giải phóng trạng thái modal khi unmount.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  // Không cho phép đóng hộp thoại khi đang gửi yêu cầu hủy.
  function handleClose() {
    if (!isSubmitting) onClose();
  }

  // Kiểm tra điều kiện trước khi xác nhận hủy vận đơn.
  function handleConfirm() {
    if (canCancel && !isSubmitting) onConfirm();
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="cancel-shipment-title"
      onCancel={event => { event.preventDefault(); handleClose(); }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border-0 bg-white p-5 shadow-xl backdrop:bg-black/40">

      <CircleX size={32} strokeWidth={1.5} className="text-red-600" />

      <h3 id="cancel-shipment-title" className="mt-3 font-display text-xl text-[#0f1f3d]">
        Hủy vận đơn GHN?
      </h3>

      <p className="mt-2 text-xs leading-relaxed text-stone-500">
        Bạn có chắc chắn muốn hủy vận đơn <b>{shipment.trackingCode || shipment.clientOrderCode}</b>?
      </p>

      {/* Giải thích phạm vi của thao tác hủy vận đơn */}
      <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 p-3">
        <AlertTriangle size={17} className="shrink-0 text-amber-600" />
        <div className="space-y-1 text-[11px] leading-relaxed text-amber-800">
          <p>Chỉ hủy yêu cầu vận chuyển trên GHN.</p>
          <p>Không hủy đơn hàng, không hoàn tiền và không giải phóng tồn kho hoặc serial.</p>
          <p>Chỉ tạo lại vận đơn sau khi GHN xác nhận hủy thành công.</p>
        </div>
      </div>

      {!canCancel && (
        <p role="alert" className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-700">
          Vận đơn không còn đủ điều kiện hủy.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-md bg-red-50 p-3 text-xs text-red-700">{error}</p>
      )}

      {/* Các thao tác xác nhận hủy */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={handleClose} disabled={isSubmitting}
          className="h-10 rounded-md border border-stone-300 text-xs font-semibold text-stone-600 disabled:opacity-50">
          Quay lại
        </button>
        <button type="button" onClick={handleConfirm} disabled={!canCancel || isSubmitting}
          className="flex h-10 items-center justify-center gap-2 rounded-md bg-red-600 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50">
          {isSubmitting && <LoaderCircle size={15} className="animate-spin" />}
          {isSubmitting ? 'Đang hủy...' : 'Hủy vận đơn'}
        </button>
      </div>
    </dialog>
  );
}