'use client';

import { useEffect, useRef, useState } from 'react';
import { PackageCheck, AlertCircle, LoaderCircle, ShieldCheck } from 'lucide-react';
import type { AdminOrderDetailResponse, OrderReturnReceiveRequest } from '../../types/order-admin.type';
import type { ReturnDisposition } from '../../types/order-serial.type';
import { RETURN_DISPOSITION_OPTIONS } from '../../utils/order-status';
import { formatOrderAttributes, formatOrderPrice } from '../../utils/order-format';

type Props = {
  order: AdminOrderDetailResponse;
  isSubmitting: boolean;
  canReceive: boolean;
  source?: 'ghn' | 'customer';
  error?: string | null;
  onClose: () => void;
  onConfirm: (payload: OrderReturnReceiveRequest) => void;
};

export default function AdminOrderReturnDialog({
  order, isSubmitting, canReceive, source = 'ghn', error, onClose, onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [dispositions, setDispositions] = useState<Partial<Record<number, ReturnDisposition>>>({});
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  // Lấy toàn bộ serial thuộc đơn hàng cần kiểm nhận.
  const serialRows = order.items.flatMap(item =>
    (item.serials ?? []).map(serial => ({
      item,
      serial,
    })),
  );

  const serialIds = serialRows.map(({ serial }) => serial.serialId);

  // Kiểm tra danh sách serial đầy đủ, không trùng lặp.
  const hasValidSerials =
    serialRows.length > 0 &&
    serialRows.length === order.totalQuantity &&
    new Set(serialIds).size === serialRows.length &&
    serialRows.every(({ serial }) =>
      Number.isSafeInteger(serial.serialId) &&
      serial.serialId > 0 &&
      serial.status === 'SOLD' &&
      serial.returnDisposition == null,
    );

  // Thống kê kết quả kiểm nhận theo lựa chọn hiện tại.
  const selectedCount = serialIds.filter(id => dispositions[id] != null).length;
  const restockCount = serialIds.filter(id => dispositions[id] === 'RESTOCK').length;
  const damagedCount = serialIds.filter(id => dispositions[id] === 'DAMAGED').length;
  const repairCount = serialIds.filter(id => dispositions[id] === 'REPAIR').length;

  const isReasonValid = reason.trim().length > 0 && reason.trim().length <= 255;

  // Chỉ cho gửi khi toàn bộ serial đã được kiểm tra.
  const canSubmit =
    canReceive &&
    !isSubmitting &&
    hasValidSerials &&
    selectedCount === serialRows.length &&
    isReasonValid &&
    confirmed;

  // Xác định kết quả thanh toán dự kiến sau kiểm nhận.
  const requiresRefund = order.paymentStatus === 'PAID';
  const isCodUnpaid = order.paymentMethod === 'COD' && order.paymentStatus === 'UNPAID';

  // Mở native dialog khi component được mount.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  // Cập nhật kết quả kiểm nhận của từng serial.
  function handleDispositionChange(serialId: number, value: string) {
    if (isSubmitting) return;

    const disposition = RETURN_DISPOSITION_OPTIONS.find(option => option.value === value)?.value;

    setDispositions(previous => ({
      ...previous,
      [serialId]: disposition,
    }));
  }

  // Chặn đóng dialog khi request đang thực hiện.
  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  // Tạo request kiểm nhận toàn bộ serial.
  function handleConfirm() {
    if (!canSubmit) return;

    const serials: OrderReturnReceiveRequest['serials'] = [];

    for (const serialId of serialIds) {
      const disposition = dispositions[serialId];

      if (!disposition) return;

      serials.push({ serialId, disposition });
    }

    onConfirm({
      serials,
      reason: reason.trim(),
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="receive-return-title"
      onCancel={event => {
        event.preventDefault();
        handleClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border-0 bg-white p-5 shadow-xl backdrop:bg-black/40"
    >
      {/* Tiêu đề */}
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#f6f2e9] text-[#9a7b3c]">
          <PackageCheck size={24} strokeWidth={1.7} />
        </div>
        <div>
          <h3 id="receive-return-title" className="font-display text-xl text-[#0f1f3d]">
            Kiểm nhận hàng hoàn
          </h3>
          <p className="mt-1 text-xs text-stone-500">Đơn hàng #{order.orderCode}</p>
        </div>
      </div>

      {/* Hướng dẫn kiểm nhận */}
      <div className="mt-4 flex items-start gap-2 rounded-lg bg-[#f6f2e9] p-3 text-xs leading-relaxed text-stone-600">
        <ShieldCheck size={18} className="shrink-0 text-[#9a7b3c]" />
        <p>
          Vui lòng kiểm tra thực tế từng sản phẩm. Chỉ những serial đủ điều kiện
          bán lại mới được nhập kho. Bảo hành của lần bán này sẽ được thu hồi
          nếu trước đó đã được kích hoạt.
        </p>
      </div>

      {/* Danh sách sản phẩm và serial */}
      <div className="mt-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-[#0f1f3d]">Sản phẩm cần kiểm nhận</h4>
          <span className="text-xs text-stone-500">
            {selectedCount}/{serialRows.length} serial
          </span>
        </div>

        {!serialRows.length && (
          <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-700">
            Không tìm thấy serial cần kiểm nhận.
          </p>
        )}

        {order.items.map(item => {
          const attributes = formatOrderAttributes(item.attributes);

          return (
            <div key={item.orderItemId} className="rounded-lg border border-stone-200 p-3">
              {/* Thông tin sản phẩm */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0f1f3d]">{item.productName}</p>
                  <p className="mt-1 text-[11px] text-stone-500">SKU: {item.sku}</p>
                  {attributes && <p className="mt-1 text-[11px] text-stone-500">{attributes}</p>}
                </div>
                <span className="shrink-0 text-xs text-stone-500">SL: {item.quantity}</span>
              </div>

              {/* Lựa chọn kết quả kiểm nhận từng serial */}
              <div className="mt-3 space-y-2">
                {(item.serials ?? []).map(serial => {
                  const selected = RETURN_DISPOSITION_OPTIONS.find(
                    option => option.value === dispositions[serial.serialId],
                  );

                  return (
                    <div key={serial.serialId} className="rounded-md border border-stone-200 bg-stone-50 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="break-all font-mono text-xs font-semibold text-[#0f1f3d]">
                          {serial.serialNumber}
                        </p>
                        <span className="rounded border border-stone-200 bg-white px-2 py-0.5 text-[10px] text-stone-600">
                          {serial.status}
                        </span>
                      </div>

                      <label htmlFor={`return-serial-${serial.serialId}`} className="mt-2 block text-[11px] font-medium text-stone-600">
                        Kết quả kiểm nhận
                      </label>

                      <select
                        id={`return-serial-${serial.serialId}`}
                        value={dispositions[serial.serialId] ?? ''}
                        disabled={isSubmitting || !canReceive || !hasValidSerials}
                        onChange={event => handleDispositionChange(serial.serialId, event.target.value)}
                        className="mt-1.5 h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-xs text-[#0f1f3d] outline-none focus:border-[#9a7b3c] disabled:opacity-50"
                      >
                        <option value="">Chọn kết quả kiểm nhận</option>
                        {RETURN_DISPOSITION_OPTIONS.map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>

                      {selected && (
                        <p className="mt-2 text-[11px] leading-relaxed text-stone-500">
                          {selected.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Thống kê kết quả kiểm nhận */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-center">
          <p className="text-xl font-semibold text-emerald-700">{restockCount}</p>
          <p className="mt-1 text-[11px] text-emerald-700">Nhập kho</p>
        </div>
        <div className="rounded-lg border border-red-100 bg-red-50 p-3 text-center">
          <p className="text-xl font-semibold text-red-700">{damagedCount}</p>
          <p className="mt-1 text-[11px] text-red-700">Hư hỏng</p>
        </div>
        <div className="rounded-lg border border-amber-100 bg-amber-50 p-3 text-center">
          <p className="text-xl font-semibold text-amber-700">{repairCount}</p>
          <p className="mt-1 text-[11px] text-amber-700">Sửa chữa</p>
        </div>
      </div>

      {/* Tiến độ kiểm nhận */}
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-100">
        <div
          className="h-full rounded-full bg-[#9a7b3c] transition-all"
          style={{
            width: `${serialRows.length ? selectedCount / serialRows.length * 100 : 0}%`,
          }}
        />
      </div>

      {/* Kết quả xử lý thanh toán dự kiến */}
      <div className="mt-4 rounded-lg border border-stone-200 p-3">
        <h4 className="text-xs font-semibold text-[#0f1f3d]">Xử lý thanh toán dự kiến</h4>

        {requiresRefund && (
          <div className="mt-2 space-y-1 text-xs text-amber-700">
            <p>Đã thanh toán → Chờ hoàn tiền</p>
            <p>Giá trị đơn hàng: {formatOrderPrice(order.totalAmount)}</p>
            <p className="text-[11px] leading-relaxed">
              Kiểm nhận chỉ ghi nhận yêu cầu hoàn tiền, không thực hiện hoàn tiền trực tiếp.
            </p>
          </div>
        )}

        {isCodUnpaid && (
          <div className="mt-2 space-y-1 text-xs text-stone-600">
            <p>Chưa thanh toán → Hủy thanh toán</p>
            <p className="text-[11px]">Không phát sinh hoàn tiền.</p>
          </div>
        )}

        {!requiresRefund && !isCodUnpaid && (
          <p className="mt-2 text-xs text-amber-700">
            Thanh toán chưa đủ điều kiện xử lý hoàn hàng.
          </p>
        )}
      </div>

      {/* Lý do kiểm nhận */}
      <div className="mt-4">
        <label htmlFor="return-reason" className="text-xs font-semibold text-[#0f1f3d]">
          Lý do kiểm nhận <span className="text-red-500">*</span>
        </label>
        <textarea
          id="return-reason"
          value={reason}
          onChange={event => setReason(event.target.value)}
          disabled={isSubmitting}
          maxLength={255}
          rows={3}
          placeholder="Nhập lý do và ghi chú kiểm nhận hàng hoàn..."
          className="mt-2 w-full resize-y rounded-md border border-stone-300 p-3 text-xs outline-none focus:border-[#9a7b3c] disabled:opacity-50"
        />
        <p className="mt-1 text-right text-[10px] text-stone-400">{reason.length}/255</p>
      </div>

      {/* Xác nhận đã kiểm tra thực tế */}
      <label className="mt-4 flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-stone-600">
        <input
          type="checkbox"
          checked={confirmed}
          disabled={isSubmitting}
          onChange={event => setConfirmed(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#9a7b3c]"
        />
        {source === 'ghn'
          ? 'Tôi xác nhận đã nhận và kiểm tra toàn bộ sản phẩm GHN hoàn về.'
          : 'Tôi xác nhận kho đã nhận kiện hàng trả và đã kiểm tra toàn bộ sản phẩm.'}
      </label>

      {/* Cảnh báo khi dữ liệu không còn hợp lệ */}
      {(!canReceive || !hasValidSerials) && !isSubmitting && (
        <div className="mt-3 flex items-start gap-2 rounded-md bg-amber-50 p-3 text-xs text-amber-700">
          <AlertCircle size={15} className="shrink-0" />
          Đơn hàng hoặc danh sách serial hiện không đủ điều kiện kiểm nhận.
        </div>
      )}

      {/* Lỗi trả về từ Backend */}
      {error && (
        <div role="alert" className="mt-3 flex items-start gap-2 rounded-md bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0" />
          <p className="break-words">{error}</p>
        </div>
      )}

      {/* Các nút thao tác */}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button type="button" disabled={isSubmitting} onClick={handleClose}
          className="h-10 rounded-md border border-stone-300 text-xs font-semibold text-stone-600 hover:bg-stone-50 disabled:opacity-50">
          Quay lại
        </button>

        <button type="button" disabled={!canSubmit} onClick={handleConfirm}
          className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#1b3052] disabled:cursor-not-allowed disabled:opacity-50">
          {isSubmitting && <LoaderCircle size={15} className="animate-spin" />}
          {isSubmitting ? 'Đang kiểm nhận...' : 'Xác nhận kiểm nhận'}
        </button>
      </div>
    </dialog>
  );
}
