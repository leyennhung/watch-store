'use client';

import { useState } from 'react';
import {
  Barcode, Plus, Trash2, CheckCircle2, AlertCircle,
  LoaderCircle, ShieldCheck, ShieldOff, PackageCheck,
} from 'lucide-react';

import { formatWarrantyDate, formatOrderDate } from '../../utils/order-format';
import type { OrderItemResponse, OrderStatus } from '../../types/order.type';
import type { SerialNumberStatus, ReturnDisposition } from '../../types/order-serial.type';
import { useAdminOrderSerialActions } from '../../hooks/useAdminOrderSerials';
import AdminSerialSelectDialog from './AdminSerialSelectDialog';

type Props = {
  userId: string;
  orderId: string;
  orderStatus: OrderStatus;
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

const RETURN_CONFIG: Record<ReturnDisposition, {
  label: string;
  className: string;
}> = {
  RESTOCK: {
    label: 'Đã nhập lại kho',
    className: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  },
  DAMAGED: {
    label: 'Sản phẩm hư hỏng',
    className: 'border-red-100 bg-red-50 text-red-700',
  },
  REPAIR: {
    label: 'Chuyển sửa chữa',
    className: 'border-amber-100 bg-amber-50 text-amber-700',
  },
};

export default function AdminOrderSerials({
  userId, orderId, orderStatus, item, canAssign, canRelease,
}: Props) {
  const [selectOpen, setSelectOpen] = useState(false);
  const [releaseId, setReleaseId] = useState<number | null>(null);
  const [reason, setReason] = useState('Thay đổi serial phân bổ');

  const { assignSerials, releaseSerial, isSubmitting } =
    useAdminOrderSerialActions(userId, orderId, item.orderItemId);

  const isReturning = orderStatus === 'RETURNING';
  const isReturned = orderStatus === 'RETURNED';
  const isReturnFlow = isReturning || isReturned;

  // Lấy danh sách serial và kết quả kiểm nhận của đơn hàng.
  const serials = item.serials ?? [];
  const assigned = new Set(serials.map(serial => serial.serialId)).size;
  const remaining = Math.max(item.quantity - assigned, 0);

  const inspected = new Set(
    serials.filter(serial =>
      serial.returnDisposition != null &&
      RETURN_CONFIG[serial.returnDisposition] != null,
    ).map(serial => serial.serialId),
  ).size;

  // Trong luồng hoàn hàng, hiển thị tiến độ kiểm nhận thay vì phân bổ.
  const processed = isReturnFlow ? inspected : assigned;
  const progress = item.quantity > 0
    ? Math.min(processed / item.quantity * 100, 100) : 0;

  const complete = item.quantity > 0 &&
    processed === item.quantity &&
    assigned === item.quantity &&
    serials.length === item.quantity;

  // Chỉ cho thu hồi serial trước khi bàn giao.
  function canReleaseSerial(serialId: number): boolean {
    return !isReturnFlow && canRelease && serials.some(serial =>
      serial.serialId === serialId &&
      serial.status === 'RESERVED' &&
      serial.returnDisposition == null,
    );
  }

  // Mở dialog phân bổ serial.
  function openSelect() {
    if (isReturnFlow || !canAssign || isSubmitting || remaining <= 0) return;
    assignSerials.reset();
    setSelectOpen(true);
  }

  // Gán serial và kiểm tra danh sách ID hợp lệ.
  function handleAssign(ids: number[]) {
    if (isReturnFlow || !canAssign || isSubmitting ||
      ids.length === 0 || ids.length > remaining ||
      new Set(ids).size !== ids.length ||
      ids.some(id => !Number.isSafeInteger(id) || id <= 0) ||
      ids.some(id => serials.some(serial => serial.serialId === id))) return;

    assignSerials.mutate(ids, {
      onSuccess: () => setSelectOpen(false),
    });
  }

  // Đóng dialog phân bổ.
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

  // Đóng xác nhận thu hồi.
  function closeRelease() {
    if (isSubmitting) return;
    setReleaseId(null);
    setReason('');
    releaseSerial.reset();
  }

  // Thu hồi serial trước khi bàn giao.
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

      {/* Tiêu đề và tiến độ serial */}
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
          {processed}/{item.quantity} {isReturnFlow ? 'đã kiểm nhận' : 'đã gán'}
        </span>
      </div>

      {/* Thanh tiến độ */}
      <div className="h-1.5 overflow-hidden rounded-full bg-stone-200">
        <div className={`h-full rounded-full transition-all ${
          complete ? 'bg-green-600' : 'bg-[#9a7b3c]'
        }`} style={{ width: `${progress}%` }} />
      </div>

      {/* Danh sách serial thuộc đơn hàng */}
      {serials.length === 0 ? (
        <p className="rounded-md border border-dashed border-stone-200 bg-white p-3 text-center text-xs text-stone-500">
          {isReturnFlow
            ? 'Không tìm thấy lịch sử serial của đơn hàng.'
            : 'Chưa phân bổ Serial Number'}
        </p>
      ) : (
        <div className="space-y-2">
          {serials.map(serial => {
            const disposition = serial.returnDisposition;
            const returnConfig = disposition ? RETURN_CONFIG[disposition] : null;

            const hasWarrantyDate = Boolean(
              serial.warrantyStartDate || serial.warrantyEndDate,
            );

            const hasFullWarrantyDate = Boolean(
              serial.warrantyStartDate && serial.warrantyEndDate,
            );

            const warrantyRevoked = Boolean(serial.warrantyRevokedAt);
            const allowRelease = canReleaseSerial(serial.serialId);

            return (
              <div key={serial.serialId} className="rounded-lg border border-stone-200 bg-white p-2.5">

                {/* Thông tin serial */}
                <div className="flex items-center gap-2">
                  <Barcode size={16} className="shrink-0 text-[#9a7b3c]" />

                  <div className="min-w-0 flex-1">
                    <p className="break-all text-xs font-semibold text-[#0f1f3d]">
                      {serial.serialNumber}
                    </p>

                    {/* Không dùng trạng thái kho hiện tại làm kết quả lịch sử */}
                    <p className="mt-0.5 text-[10px] text-stone-500">
                      {returnConfig
                        ? 'Serial thuộc lịch sử đơn hàng đã hoàn'
                        : isReturned
                          ? 'Chưa có dữ liệu kết quả kiểm nhận'
                          : STATUS_LABEL[serial.status] ?? serial.status}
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

                {/* Kết quả kiểm nhận của lần bán này */}
                {returnConfig ? (
                  <div className={`mt-2 rounded-md border p-2.5 ${returnConfig.className}`}>
                    <div className="flex items-center gap-1.5">
                      <PackageCheck size={14} className="shrink-0" />
                      <p className="text-[11px] font-semibold">
                        {returnConfig.label}
                      </p>
                    </div>

                    <p className="mt-1 text-[10px] leading-relaxed">
                      Kết quả kiểm nhận được lưu theo đơn hàng này.
                    </p>
                  </div>
                ) : isReturning ? (
                  <p className="mt-2 rounded-md bg-orange-50 p-2 text-[11px] text-orange-700">
                    Đang chờ kiểm nhận hàng hoàn.
                  </p>
                ) : isReturned && (
                  <p className="mt-2 rounded-md bg-amber-50 p-2 text-[11px] text-amber-700">
                    Thiếu thông tin kết quả kiểm nhận. Cần kiểm tra dữ liệu.
                  </p>
                )}

                {/* Thông tin bảo hành của lần bán này */}
                {(hasWarrantyDate || warrantyRevoked) && (
                  <div className={`mt-2 rounded-md border p-2.5 ${
                    warrantyRevoked
                      ? 'border-red-100 bg-red-50 text-red-800'
                      : isReturned || !hasFullWarrantyDate
                        ? 'border-amber-100 bg-amber-50 text-amber-800'
                        : 'border-emerald-100 bg-emerald-50 text-emerald-800'
                  }`}>
                    <div className="flex items-center gap-1.5">
                      {warrantyRevoked
                        ? <ShieldOff size={14} className="shrink-0" />
                        : <ShieldCheck size={14} className="shrink-0" />}

                      <p className="text-[11px] font-semibold">
                        {warrantyRevoked
                          ? 'Bảo hành đã thu hồi'
                          : isReturned
                            ? 'Lịch sử bảo hành'
                            : 'Thông tin bảo hành'}
                      </p>
                    </div>

                    {hasWarrantyDate && (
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
                    )}

                    {warrantyRevoked ? (
                      <div className="mt-2 border-t border-red-100 pt-2">
                        <p className="text-[11px] font-medium">
                          Thu hồi: {formatOrderDate(serial.warrantyRevokedAt)}
                        </p>
                        <p className="mt-1 text-[10px] leading-relaxed">
                          Bảo hành của lần bán này không còn hiệu lực.
                          Ngày bảo hành cũ được giữ để tra cứu lịch sử.
                        </p>
                      </div>
                    ) : isReturned ? (
                      <p className="mt-2 text-[10px] text-amber-700">
                        Chưa có thông tin thời điểm thu hồi bảo hành.
                        Cần kiểm tra dữ liệu Backend.
                      </p>
                    ) : !hasFullWarrantyDate && (
                      <p className="mt-2 text-[10px] text-amber-700">
                        Thông tin ngày bảo hành chưa đầy đủ.
                      </p>
                    )}
                  </div>
                )}

                {/* Xác nhận thu hồi serial trước khi bàn giao */}
                {releaseId === serial.serialId && allowRelease && (
                  <div className="mt-2 space-y-2 border-t border-stone-100 pt-2">
                    <p className="text-xs font-medium text-stone-700">
                      Thu hồi serial khỏi dòng sản phẩm?
                    </p>

                    <textarea value={reason}
                      onChange={event => setReason(event.target.value)}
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

      {/* Cảnh báo dữ liệu serial không hợp lệ */}
      {(assigned > item.quantity || assigned !== serials.length ||
        (isReturnFlow && assigned !== item.quantity) ||
        (isReturned && !complete)) && (
        <div role="alert" className="flex items-start gap-2 rounded-md bg-amber-50 p-2.5 text-xs text-amber-700">
          <AlertCircle size={15} className="shrink-0" />
          Dữ liệu serial hoặc kết quả kiểm nhận chưa đầy đủ.
        </div>
      )}

      {/* Lỗi thu hồi serial */}
      {releaseSerial.isError && !isReturnFlow && (
        <div role="alert" className="flex items-start gap-2 rounded-md bg-red-50 p-2.5 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0" />
          <span>{releaseSerial.error.message}</span>
        </div>
      )}

      {/* Nút phân bổ serial trước khi bàn giao */}
      {!isReturnFlow && canAssign && remaining > 0 && (
        <button type="button" disabled={isSubmitting} onClick={openSelect}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#0f1f3d] text-xs font-semibold text-white hover:bg-[#192d50] disabled:opacity-50">
          <Plus size={16} /> Gán Serial Number
        </button>
      )}

      {/* Thông báo hoàn tất phân bổ hoặc kiểm nhận */}
      {complete && (isReturned || (!isReturnFlow && canAssign)) && (
        <div className="flex items-center gap-2 rounded-md bg-green-50 p-2.5 text-xs text-green-700">
          <CheckCircle2 size={15} className="shrink-0" />
          {isReturned
            ? 'Đã kiểm nhận đầy đủ serial của sản phẩm.'
            : 'Đã phân bổ đủ serial cho sản phẩm.'}
        </div>
      )}

      {/* Dialog chọn serial */}
      {selectOpen && !isReturnFlow && (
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