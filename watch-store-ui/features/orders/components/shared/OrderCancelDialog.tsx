'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CircleX, LoaderCircle, X } from 'lucide-react';

const CUSTOMER_REASONS = [
  'Thay đổi nhu cầu mua hàng',
  'Đặt nhầm sản phẩm',
  'Muốn thay đổi thông tin đơn hàng',
  'Thời gian giao hàng không phù hợp',
  'Lý do khác',
];

const ADMIN_REASONS = [
  'Khách hàng yêu cầu hủy đơn',
  'Không thể liên hệ khách hàng',
  'Thông tin đơn hàng không hợp lệ',
  'Không thể đáp ứng yêu cầu giao hàng',
  'Lý do khác',
];

type Props = {
  orderCode: string;
  audience: 'customer' | 'admin';
  isPaid: boolean;
  isSubmitting: boolean;
  canCancel: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

export default function OrderCancelDialog({
  orderCode, audience, isPaid, isSubmitting, canCancel, error, onClose, onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState('');
  const [other, setOther] = useState('');

  const reasons = audience === 'admin' ? ADMIN_REASONS : CUSTOMER_REASONS;
  const reason = (selected === 'Lý do khác' ? other : selected).trim();
  const valid = Boolean(reason) && reason.length <= 500;

  // Mở modal khi component được mount.
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  // Kiểm tra dữ liệu trước khi gửi request.
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!valid || !canCancel || isSubmitting) return;
    onConfirm(reason);
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="cancel-order-title"
      onCancel={e => { e.preventDefault(); if (!isSubmitting) onClose(); }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-stone-200 bg-white p-5 shadow-xl backdrop:bg-black/40">

      <form onSubmit={handleSubmit}>
        {/* Tiêu đề */}
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-700">
            <CircleX size={23} strokeWidth={1.7} />
          </div>

          <button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Đóng"
            className="rounded-md p-1 text-stone-400 hover:bg-stone-100 disabled:opacity-50">
            <X size={19} />
          </button>
        </div>

        <h3 id="cancel-order-title" className="mt-3 font-display text-xl text-[#0f1f3d]">Hủy đơn hàng</h3>
        <p className="mt-2 break-words text-xs leading-relaxed text-stone-500">
          Bạn đang yêu cầu hủy đơn <b className="text-[#0f1f3d]">#{orderCode}</b>.
          Vui lòng cung cấp lý do hủy.
        </p>

        {/* Danh sách lý do */}
        <fieldset disabled={isSubmitting} className="mt-4 space-y-2">
          <legend className="mb-2 text-xs font-semibold text-[#0f1f3d]">Lý do hủy đơn hàng *</legend>

          {reasons.map(item => (
            <label key={item}
              className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2.5 text-xs transition-colors ${
                selected === item ? 'border-[#9a7b3c] bg-[#f6f2e9]' : 'border-stone-200 hover:bg-stone-50'
              }`}>
              <input type="radio" name="cancellationReason" value={item} checked={selected === item}
                onChange={() => setSelected(item)} className="accent-[#9a7b3c]" />
              {item}
            </label>
          ))}

          {selected === 'Lý do khác' && (
            <div>
              <textarea value={other} onChange={e => setOther(e.target.value)} maxLength={500} rows={3}
                aria-label="Lý do hủy khác" placeholder="Nhập lý do hủy đơn hàng..."
                className="w-full resize-none rounded-md border border-stone-300 p-3 text-xs outline-none focus:border-[#9a7b3c]" />
              <p className="text-right text-[10px] text-stone-400">{other.length}/500</p>
            </div>
          )}
        </fieldset>

        {/* Cảnh báo hủy và hoàn tiền */}
        <div className="mt-4 flex items-start gap-2 rounded-md bg-red-50 p-3 text-[11px] leading-relaxed text-red-700">
          <AlertCircle size={15} className="shrink-0" />
          Đơn hàng đã hủy không thể khôi phục. Bạn cần đặt đơn mới nếu muốn tiếp tục mua hàng.
        </div>

        {isPaid && (
          <div className="mt-2 rounded-md bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-700">
            Đơn đã thanh toán. Sau khi hủy, khoản tiền sẽ chuyển sang chờ xử lý hoàn tiền.
          </div>
        )}

        {/* Thông báo lỗi */}
        {error && <p role="alert" className="mt-3 rounded-md bg-red-50 p-3 text-xs text-red-700">{error}</p>}

        {!canCancel && !isSubmitting && (
          <p className="mt-3 text-xs text-amber-700">Đơn hàng không còn đủ điều kiện hủy.</p>
        )}

        {/* Nút thao tác */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} disabled={isSubmitting}
            className="h-10 rounded-md border border-stone-300 text-xs font-semibold text-stone-600 hover:bg-stone-50 disabled:opacity-50">
            Quay lại
          </button>

          <button type="submit" disabled={!valid || !canCancel || isSubmitting}
            className="flex h-10 items-center justify-center gap-2 rounded-md bg-red-700 text-xs font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50">
            {isSubmitting && <LoaderCircle size={14} className="animate-spin" />}
            {isSubmitting ? 'Đang hủy...' : 'Xác nhận hủy'}
          </button>
        </div>
      </form>
    </dialog>
  );
}