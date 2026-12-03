'use client';

import { useState } from 'react';
import {
  Barcode, Plus, Trash2, CheckCircle2,
  AlertCircle, LoaderCircle, ShieldCheck,
} from 'lucide-react';
import { formatWarrantyDate } from '../../utils/order-format';
import type { OrderItemResponse } from '../../types/order.type';
import type { SerialNumberStatus } from '../../types/order-serial.type';
import { useAdminOrderSerialActions } from '../../hooks/useAdminOrderSerials';
import AdminSerialSelectDialog from './AdminSerialSelectDialog';

type Props = {
  userId: string;
  orderId: string;
  item: OrderItemResponse;
  canAssign: boolean;
  canRelease: boolean;
};

const STATUS_LABEL: Record<SerialNumberStatus, string> = {
  IN_STOCK: 'Có trong kho',
  RESERVED: 'Đã phân bổ',
  SOLD: 'Đã xuất kho',
  RETURNED: 'Đã trả hàng',
  WARRANTY: 'Đang bảo hành',
  REPAIR: 'Đang sửa chữa',
  DAMAGED: 'Hư hỏng',
};

export default function AdminOrderSerials({
  userId, orderId, item, canAssign, canRelease,
}: Props) {
  const [selectOpen, setSelectOpen] = useState(false);
  const [releaseId, setReleaseId] = useState<number | null>(null);
  const [reason, setReason] = useState('Thay đổi serial phân bổ');

  const { assignSerials, releaseSerial, isSubmitting } =
    useAdminOrderSerialActions(userId, orderId, item.orderItemId);

  // Tính số lượng và tiến độ phân bổ serial.
  const serials = item.serials ?? [];
  const assigned = new Set(serials.map(serial => serial.serialId)).size;
  const remaining = Math.max(item.quantity - assigned, 0);

  const progress = item.quantity > 0
    ? Math.min(assigned / item.quantity * 100, 100) : 0;

  const complete = item.quantity > 0 &&
    assigned === item.quantity && serials.length === item.quantity;

  // Kiểm tra serial còn đủ điều kiện thu hồi.
  function canReleaseSerial(serialId: number): boolean {
    return canRelease && serials.some(serial =>
      serial.serialId === serialId && serial.status === 'RESERVED'
    );
  }

  // Mở dialog phân bổ serial.
  function openSelect() {
    if (!canAssign || isSubmitting || remaining <= 0) return;

    assignSerials.reset();
    setSelectOpen(true);
  }

  // Gửi yêu cầu gán serial và kiểm tra ID trùng lặp.
  function handleAssign(ids: number[]) {
    if (!canAssign || isSubmitting || ids.length === 0 ||
      ids.length > remaining || new Set(ids).size !== ids.length ||
      ids.some(id => !Number.isSafeInteger(id) || id <= 0) ||
      ids.some(id => serials.some(serial => serial.serialId === id))) return;

    assignSerials.mutate(ids, {
      onSuccess: () => setSelectOpen(false),
    });
  }

  // Đóng dialog phân bổ khi không có request đang xử lý.
  function closeSelect() {
    if (isSubmitting) return;

    setSelectOpen(false);
    assignSerials.reset();
  }

  // Mở xác nhận thu hồi serial.
  function openRelease(serialId: number) {
    if (!canReleaseSerial(serialId) || isSubmitting) return;

    releaseSerial.reset();
    setReason('Thay đổi serial phân bổ');
    setReleaseId(serialId);
  }

  // Đóng xác nhận thu hồi serial.
  function closeRelease() {
    if (isSubmitting) return;

    setReleaseId(null);
    setReason('');
    releaseSerial.reset();
  }

  // Gửi yêu cầu thu hồi serial sau khi kiểm tra điều kiện hiện tại.
  function handleRelease(serialId: number) {
    const normalized = reason.trim();

    if (releaseId !== serialId || !canReleaseSerial(serialId) ||
      isSubmitting || !normalized || normalized.length > 255) return;

    releaseSerial.mutate({ serialId, reason: normalized }, {
      onSuccess: () => {
        setReleaseId(null);
        setReason('');
      },
    });
  }

  return (
    <div className="mt-3 space-y-3 rounded-lg border border-[#e9e4da] bg-[#faf8f3] p-3">
      {/* Tiêu đề và tiến độ phân bổ */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Barcode size={17} className="text-[#9a7b3c]" />
          <h4 className="text-xs font-semibold text-[#0f1f3d]">
            Serial Number
          </h4>
        </div>

        <span className={`inline-flex items-center gap-1 text-xs font-semibold ${
          complete ? 'text-green-700' : 'text-[#9a7b3c]'
        }`}>
          {complete && <CheckCircle2 size={14} />}
          {assigned}/{item.quantity} đã gán
        </span>
      </div>

      {/* Thanh tiến độ */}
      <div className="h-1.5 overflow-hidden rounded-full bg-stone-200">
        <div className={`h-full rounded-full transition-all ${
          complete ? 'bg-green-600' : 'bg-[#9a7b3c]'
        }`} style={{ width: `${progress}%` }} />
      </div>

      {/* Danh sách serial đã phân bổ */}
      {serials.length === 0 ? (
        <p className="rounded-md border border-dashed border-stone-200 bg-white p-3 text-center text-xs text-stone-500">
          Chưa phân bổ Serial Number
        </p>
      ) : (
        <div className="space-y-2">
          {serials.map(serial => {
            // Kiểm tra thông tin bảo hành thực tế từ Backend.
            const hasWarrantyDate = Boolean(
              serial.warrantyStartDate || serial.warrantyEndDate
            );

            const hasFullWarrantyDate = Boolean(
              serial.warrantyStartDate && serial.warrantyEndDate
            );

            const allowRelease = canReleaseSerial(serial.serialId);

            return (
              <div key={serial.serialId}
                className="rounded-lg border border-stone-200 bg-white p-2.5">

                {/* Thông tin serial và trạng thái */}
                <div className="flex items-center gap-2">
                  <Barcode size={16} className="shrink-0 text-[#9a7b3c]" />

                  <div className="min-w-0 flex-1">
                    <p className="break-all text-xs font-semibold text-[#0f1f3d]">
                      {serial.serialNumber}
                    </p>

                    <p className="mt-0.5 text-[10px] text-stone-500">
                      {STATUS_LABEL[serial.status] ?? serial.status}
                    </p>
                  </div>

                  {allowRelease && (
                    <button type="button" disabled={isSubmitting}
                      aria-label={`Thu hồi ${serial.serialNumber}`}
                      onClick={() => openRelease(serial.serialId)}
                      className="rounded-md p-2 text-red-600 hover:bg-red-50 disabled:opacity-40">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                {/* Thông tin bảo hành của từng serial */}
                {hasWarrantyDate && (
                  <div className={`mt-2 rounded-md border p-2.5 ${
                    hasFullWarrantyDate
                      ? 'border-emerald-100 bg-emerald-50 text-emerald-800'
                      : 'border-amber-100 bg-amber-50 text-amber-800'
                  }`}>
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck size={14} className="shrink-0" />
                      <p className="text-[11px] font-semibold">
                        Thông tin bảo hành
                      </p>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-[10px] opacity-80">Ngày bắt đầu</p>
                        <p className="mt-0.5 text-xs font-semibold">
                          {formatWarrantyDate(serial.warrantyStartDate)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] opacity-80">Ngày hết hạn</p>
                        <p className="mt-0.5 text-xs font-semibold">
                          {formatWarrantyDate(serial.warrantyEndDate)}
                        </p>
                      </div>
                    </div>

                    {!hasFullWarrantyDate && (
                      <p className="mt-2 text-[10px] text-amber-700">
                        Thông tin ngày bảo hành chưa đầy đủ.
                      </p>
                    )}
                  </div>
                )}

                {/* Xác nhận và nhập lý do thu hồi */}
                {releaseId === serial.serialId && allowRelease && (
                  <div className="mt-2 space-y-2 border-t border-stone-100 pt-2">
                    <p className="text-xs font-medium text-stone-700">
                      Thu hồi serial khỏi dòng sản phẩm?
                    </p>

                    <textarea value={reason} onChange={e => setReason(e.target.value)}
                      maxLength={255} rows={2} disabled={isSubmitting}
                      placeholder="Nhập lý do thu hồi..."
                      className="w-full resize-none rounded-md border border-stone-200 p-2 text-xs outline-none focus:border-[#9a7b3c]" />

                    <p className="text-right text-[10px] text-stone-400">
                      {reason.length}/255
                    </p>

                    <div className="flex justify-end gap-2">
                      <button type="button" disabled={isSubmitting}
                        onClick={closeRelease}
                        className="rounded-md border border-stone-200 px-3 py-1.5 text-xs disabled:opacity-40">
                        Không
                      </button>

                      <button type="button" disabled={isSubmitting || !reason.trim()}
                        onClick={() => handleRelease(serial.serialId)}
                        className="flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50">
                        {releaseSerial.isPending && (
                          <LoaderCircle size={13} className="animate-spin" />
                        )}
                        Thu hồi
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Cảnh báo dữ liệu phân bổ không hợp lệ */}
      {(assigned > item.quantity || assigned !== serials.length) && (
        <div role="alert"
          className="flex items-start gap-2 rounded-md bg-amber-50 p-2.5 text-xs text-amber-700">
          <AlertCircle size={15} className="shrink-0" />
          Số lượng serial phân bổ không hợp lệ. Cần kiểm tra lại dữ liệu.
        </div>
      )}

      {/* Lỗi thu hồi serial */}
      {releaseSerial.isError && (
        <div role="alert"
          className="flex items-start gap-2 rounded-md bg-red-50 p-2.5 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0" />
          <span>{releaseSerial.error.message}</span>
        </div>
      )}

      {/* Nút phân bổ serial */}
      {canAssign && remaining > 0 && (
        <button type="button" disabled={isSubmitting} onClick={openSelect}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#192d50] disabled:opacity-50">
          <Plus size={16} />
          Gán Serial Number
        </button>
      )}

      {/* Thông báo phân bổ đầy đủ */}
      {complete && canAssign && (
        <div className="flex items-center gap-2 rounded-md bg-green-50 p-2.5 text-xs text-green-700">
          <CheckCircle2 size={15} className="shrink-0" />
          Đã phân bổ đủ serial cho sản phẩm.
        </div>
      )}

      {/* Dialog chọn serial */}
      {selectOpen && (
        <AdminSerialSelectDialog
          userId={userId} orderId={orderId} itemId={item.orderItemId}
          remaining={remaining} canAssign={canAssign}
          isSubmitting={isSubmitting} error={assignSerials.error?.message}
          onClose={closeSelect} onConfirm={handleAssign}
        />
      )}
    </div>
  );
}