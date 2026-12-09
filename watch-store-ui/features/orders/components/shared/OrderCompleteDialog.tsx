'use client';

import { useEffect, useRef } from 'react';
import {
  PackageCheck, CheckCircle2, LoaderCircle, AlertCircle,
} from 'lucide-react';

type Props = {
  orderCode: string;
  audience: 'admin' | 'customer';
  isSubmitting: boolean;
  canComplete: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

// Hộp thoại xác nhận hoàn thành đơn hàng dùng chung.
export default function OrderCompleteDialog({
  orderCode, audience, isSubmitting, canComplete,
  error, onClose, onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isCustomer = audience === 'customer';

  // Mở hộp thoại khi component được mount.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  // Chặn đóng hộp thoại khi đang gửi request.
  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  // Kiểm tra điều kiện trước khi xác nhận.
  function handleConfirm() {
    if (!canComplete || isSubmitting) return;
    onConfirm();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="complete-order-title"
      onCancel={event => {
        event.preventDefault();
        handleClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border-0 bg-white p-5 shadow-xl backdrop:bg-black/40"
    >
      {/* Tiêu đề hộp thoại */}
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
          <PackageCheck size={24} strokeWidth={1.7} />
        </div>

        <div>
          <h3
            id="complete-order-title"
            className="font-display text-xl text-[#0f1f3d]"
          >
            {isCustomer
              ? 'Xác nhận đã nhận hàng'
              : 'Hoàn thành đơn hàng'}
          </h3>

          <p className="mt-1 text-xs text-stone-500">
            Đơn hàng #{orderCode}
          </p>
        </div>
      </div>

      {/* Nội dung xác nhận */}
      <p className="mt-4 text-xs leading-relaxed text-stone-600">
        {isCustomer
          ? 'Vui lòng kiểm tra sản phẩm trước khi xác nhận đã nhận hàng.'
          : 'Bạn có chắc chắn muốn hoàn thành đơn hàng này không?'}
      </p>

      {/* Thông tin nghiệp vụ */}
      <div className="mt-4 space-y-2 rounded-lg bg-[#f6f2e9] p-3">
        <div className="flex items-center gap-2 text-xs text-stone-600">
          <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
          Đơn hàng đã giao thành công
        </div>

        <div className="flex items-center gap-2 text-xs text-stone-600">
          <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
          Đơn hàng đã được thanh toán đầy đủ
        </div>

        <p className="text-[11px] leading-relaxed text-stone-500">
          Sau khi xác nhận, hệ thống sẽ chuyển đơn hàng sang trạng thái
          hoàn thành nếu đáp ứng đầy đủ điều kiện nghiệp vụ.
        </p>
      </div>

      {/* Cảnh báo khi dữ liệu không còn đủ điều kiện */}
      {!canComplete && !isSubmitting && (
        <div className="mt-3 flex items-start gap-2 rounded-md bg-amber-50 p-3 text-xs text-amber-700">
          <AlertCircle size={15} className="shrink-0" />
          Đơn hàng hiện không đủ điều kiện hoàn thành.
        </div>
      )}

      {/* Hiển thị lỗi trả về từ Backend */}
      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-md bg-red-50 p-3 text-xs text-red-700"
        >
          <AlertCircle size={15} className="shrink-0" />
          <p className="break-words">{error}</p>
        </div>
      )}

      {/* Các nút thao tác */}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleClose}
          className="h-10 rounded-md border border-stone-300 text-xs font-semibold text-stone-600 hover:bg-stone-50 disabled:opacity-50"
        >
          Quay lại
        </button>

        <button
          type="button"
          disabled={!canComplete || isSubmitting}
          onClick={handleConfirm}
          className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#1b3052] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting && (
            <LoaderCircle size={15} className="animate-spin" />
          )}

          {isSubmitting ? 'Đang xử lý...' : 'Xác nhận'}
        </button>
      </div>
    </dialog>
  );
}