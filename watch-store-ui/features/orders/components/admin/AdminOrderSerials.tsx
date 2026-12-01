'use client';

import { useState } from 'react';
import {
  Barcode, Plus, Trash2, CheckCircle2,
  AlertCircle, LoaderCircle,
} from 'lucide-react';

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

  const serials = item.serials ?? [];
  const assigned = serials.length;
  const remaining = Math.max(item.quantity - assigned, 0);

  const progress = item.quantity > 0
    ? Math.min(assigned / item.quantity * 100, 100)
    : 0;

  const complete = item.quantity > 0 && assigned === item.quantity;

  // Mở dialog phân bổ serial.
  function openSelect() {
    if (!canAssign || isSubmitting || remaining <= 0) return;

    assignSerials.reset();
    setSelectOpen(true);
  }

  // Gửi yêu cầu gán serial.
  function handleAssign(ids: number[]) {
    if (
      !canAssign ||
      isSubmitting ||
      ids.length === 0 ||
      ids.length > remaining
    ) return;

    assignSerials.mutate(ids, {
      onSuccess: () => setSelectOpen(false),
    });
  }

  // Mở xác nhận thu hồi.
  function openRelease(serialId: number) {
    if (!canRelease || isSubmitting) return;

    releaseSerial.reset();
    setReason('Thay đổi serial phân bổ');
    setReleaseId(serialId);
  }

  // Gửi yêu cầu thu hồi serial.
  function handleRelease(serialId: number) {
    const normalized = reason.trim();

    if (
      !canRelease ||
      isSubmitting ||
      !normalized ||
      normalized.length > 255
    ) return;

    releaseSerial.mutate({
      serialId,
      reason: normalized,
    }, {
      onSuccess: () => {
        setReleaseId(null);
        setReason('');
      },
    });
  }

  return (
    <div className="mt-3 space-y-3 rounded-lg border border-[#e9e4da] bg-[#faf8f3] p-3">

      {/* Tiêu đề và tiến độ */}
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

      <div className="h-1.5 overflow-hidden rounded-full bg-stone-200">
        <div
          className={`h-full rounded-full transition-all ${
            complete ? 'bg-green-600' : 'bg-[#9a7b3c]'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Danh sách serial đã phân bổ */}
      {serials.length === 0 ? (
        <p className="rounded-md border border-dashed border-stone-200 bg-white p-3 text-center text-xs text-stone-500">
          Chưa phân bổ Serial Number
        </p>
      ) : (
        <div className="space-y-2">
          {serials.map(serial => (
            <div
              key={serial.serialId}
              className="rounded-lg border border-stone-200 bg-white p-2.5"
            >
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

                {canRelease && serial.status === 'RESERVED' && (
                  <button
                    type="button"
                    aria-label={`Thu hồi ${serial.serialNumber}`}
                    disabled={isSubmitting}
                    onClick={() => openRelease(serial.serialId)}
                    className="rounded-md p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              {/* Xác nhận và nhập lý do thu hồi */}
              {releaseId === serial.serialId &&
                canRelease &&
                serial.status === 'RESERVED' && (
                  <div className="mt-2 space-y-2 border-t border-stone-100 pt-2">

                    <p className="text-xs font-medium text-stone-700">
                      Thu hồi serial khỏi dòng sản phẩm?
                    </p>

                    <textarea
                      value={reason}
                      onChange={e => setReason(e.target.value)}
                      maxLength={255}
                      rows={2}
                      disabled={isSubmitting}
                      placeholder="Nhập lý do thu hồi..."
                      className="w-full resize-none rounded-md border border-stone-200 p-2 text-xs outline-none focus:border-[#9a7b3c]"
                    />

                    <p className="text-right text-[10px] text-stone-400">
                      {reason.length}/255
                    </p>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          setReleaseId(null);
                          releaseSerial.reset();
                        }}
                        className="rounded-md border border-stone-200 px-3 py-1.5 text-xs disabled:opacity-40"
                      >
                        Không
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting || !reason.trim()}
                        onClick={() => handleRelease(serial.serialId)}
                        className="flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                      >
                        {releaseSerial.isPending && (
                          <LoaderCircle size={13} className="animate-spin" />
                        )}
                        Thu hồi
                      </button>
                    </div>
                  </div>
                )}
            </div>
          ))}
        </div>
      )}

      {/* Lỗi thu hồi */}
      {releaseSerial.isError && (
        <div role="alert" className="flex items-start gap-2 rounded-md bg-red-50 p-2.5 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0" />
          <span>{releaseSerial.error.message}</span>
        </div>
      )}

      {/* Nút phân bổ serial */}
      {canAssign && remaining > 0 && (
        <button
          type="button"
          disabled={isSubmitting}
          onClick={openSelect}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#192d50] disabled:opacity-50"
        >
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
          userId={userId}
          orderId={orderId}
          itemId={item.orderItemId}
          remaining={remaining}
          canAssign={canAssign}
          isSubmitting={isSubmitting}
          error={assignSerials.error?.message}
          onClose={() => setSelectOpen(false)}
          onConfirm={handleAssign}
        />
      )}
    </div>
  );
}