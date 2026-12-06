'use client';

import { useEffect, useState } from 'react';
import {
  Truck, RefreshCw, CircleX, AlertTriangle,
  LoaderCircle, Copy, ClipboardCheck, CheckCircle2,
} from 'lucide-react';

import type { ShipmentActionResponse } from '../../types/shipment.type';
import {
  canSyncShipment, needsShipmentReconciliation,
  isProcessingShipment, isShipmentOperationExpired,
  getShipmentOperationLabel, getReconciliationErrorLabel,
  SHIPMENT_RECONCILIATION_MAX_ATTEMPTS,
} from '../../utils/shipment-status';

import AdminShipmentBadge from './AdminShipmentBadge';

type Props = {
  shipments: ShipmentActionResponse[];
  canManage: boolean;
  isSubmitting: boolean;
  syncingId?: string;
  cancellingId?: string;
  resolvingId?: string;
  canCancel: (shipment: ShipmentActionResponse) => boolean;
  canResolve: (shipment: ShipmentActionResponse) => boolean;
  onSync: (shipment: ShipmentActionResponse) => void;
  onCancel: (shipment: ShipmentActionResponse) => void;
  onResolve: (shipment: ShipmentActionResponse) => void;
};

// Định dạng số tiền vận chuyển theo đơn vị VND.
function formatPrice(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency', currency: 'VND',
  }).format(value);
}

// Định dạng thời gian vận đơn theo múi giờ Việt Nam.
function formatDate(value?: string | null): string {
  if (!value) return '—';

  const normalized = value.trim().replace(' ', 'T');
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);
  const date = new Date(hasTimezone ? normalized : `${normalized}+07:00`);

  if (!Number.isFinite(date.getTime())) return '—';

  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}

// Hiển thị một trường thông tin của vận đơn.
function ShipmentInfo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] text-stone-500">{label}</dt>
      <dd className="mt-1 break-words text-xs font-medium text-[#0f1f3d]">{children}</dd>
    </div>
  );
}

// Hiển thị thông tin theo dõi quá trình đối soát vận đơn.
function ReconciliationInfo({ shipment }: { shipment: ShipmentActionResponse }) {
  const attempts = shipment.reconciliationAttempts ?? 0;
  const manualReview = shipment.manualReviewRequired;
  const progress = Math.min(100, attempts / SHIPMENT_RECONCILIATION_MAX_ATTEMPTS * 100);

  return (
    <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-start gap-2">
        <AlertTriangle size={18} className="shrink-0 text-amber-600" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-amber-800">
            {manualReview ? 'Cần kiểm tra đối soát thủ công' : 'Vận đơn cần đối soát'}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-amber-700">
            {getReconciliationErrorLabel(shipment.lastReconciliationError)}
          </p>
        </div>
      </div>

      {/* Thông tin thao tác và kết quả đối soát gần nhất */}
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <ShipmentInfo label="Thao tác cần đối soát">
          {getShipmentOperationLabel(shipment)}
        </ShipmentInfo>
        <ShipmentInfo label="Số lần đối soát">
          {attempts}/{SHIPMENT_RECONCILIATION_MAX_ATTEMPTS}
        </ShipmentInfo>
        <ShipmentInfo label="Liên tiếp không tìm thấy">
          {shipment.consecutiveNotFound ?? 0} lần
        </ShipmentInfo>
        <ShipmentInfo label="Bắt đầu xử lý">
          {formatDate(shipment.operationStartedAt)}
        </ShipmentInfo>
        <ShipmentInfo label="Đối soát gần nhất">
          {formatDate(shipment.lastReconciliationAt)}
        </ShipmentInfo>
        <ShipmentInfo label="Lần thử tiếp theo">
          {manualReview ? 'Đã dừng tự động' : formatDate(shipment.nextReconciliationAt)}
        </ShipmentInfo>
      </dl>

      {/* Tiến độ đối soát tự động */}
      <div className="mt-4">
        <div className="flex justify-between gap-2 text-[10px] font-medium text-amber-800">
          <span>Tiến độ đối soát</span>
          <span>{attempts}/{SHIPMENT_RECONCILIATION_MAX_ATTEMPTS}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-amber-100">
          <div className="h-full rounded-full bg-amber-500 transition-all"
            style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Hướng dẫn xử lý theo kết quả đối soát */}
      <p className="mt-3 text-[11px] leading-relaxed text-amber-800">
        {manualReview
          ? 'Đã dừng đối soát tự động. Admin cần kiểm tra trên GHN Sandbox hoặc thực hiện đồng bộ lại.'
          : 'Chưa xác định được kết quả GHN. Hệ thống chưa cho phép tạo vận đơn mới hoặc thay đổi hàng đã chuẩn bị.'}
      </p>
    </div>
  );
}

// Hiển thị danh sách vận đơn và các thao tác vận chuyển khả dụng.
export default function AdminShipmentList({
  shipments, canManage, isSubmitting, syncingId, cancellingId, resolvingId,
  canCancel, canResolve, onSync, onCancel, onResolve,
}: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const hasProcessing = shipments.some(item => isProcessingShipment(item.status));

  // Cập nhật thời gian chờ để mở thao tác đối soát khi tạo/hủy bị gián đoạn.
  useEffect(() => {
    if (!hasProcessing) return;

    const timer = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, [hasProcessing]);

  // Sao chép mã vận đơn hoặc mã tham chiếu để thuận tiện tra cứu.
  async function copyCode(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
    } catch {
      setCopiedKey(null);
    }
  }

  // Tự động xóa thông báo sao chép sau một khoảng thời gian.
  useEffect(() => {
    if (!copiedKey) return;

    const timer = window.setTimeout(() => setCopiedKey(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedKey]);

  if (!shipments.length) {
    return (
      <div className="rounded-lg border border-dashed border-stone-300 py-9 text-center">
        <Truck size={30} strokeWidth={1.4} className="mx-auto text-stone-300" />
        <p className="mt-3 text-xs font-medium text-stone-600">Chưa có vận đơn</p>
        <p className="mt-1 text-[11px] text-stone-400">
          Thông tin vận chuyển sẽ xuất hiện sau khi tạo vận đơn.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {shipments.map(shipment => {
        const processing = isProcessingShipment(shipment.status);
        const expired = isShipmentOperationExpired(shipment, now);
        const reconciliation = needsShipmentReconciliation(shipment);

        const allowSync = canManage && canSyncShipment(shipment, now);
        const allowCancel = canManage && canCancel(shipment);
        const allowResolve = canManage && canResolve(shipment);

        const syncing = syncingId === shipment.shipmentId;
        const cancelling = cancellingId === shipment.shipmentId;
        const resolving = resolvingId === shipment.shipmentId;

        const trackingKey = `${shipment.shipmentId}:tracking`;
        const clientKey = `${shipment.shipmentId}:client`;

        return (
          <li key={shipment.shipmentId} className="rounded-xl border border-stone-200 p-4">

            {/* Thông tin nhận diện vận đơn */}
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">
                  {shipment.provider === 'GHN' ? 'Giao hàng nhanh' : shipment.provider}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h3 className="break-all font-display text-lg text-[#0f1f3d]">
                    {shipment.trackingCode || 'Chưa có mã vận đơn'}
                  </h3>

                  {shipment.trackingCode && (
                    <button type="button"
                      onClick={() => void copyCode(shipment.trackingCode!, trackingKey)}
                      aria-label="Sao chép mã vận đơn" title="Sao chép mã vận đơn"
                      className="text-stone-400 hover:text-[#9a7b3c]">
                      <Copy size={14} />
                    </button>
                  )}

                  {copiedKey === trackingKey && (
                    <span className="text-[10px] text-emerald-600">Đã sao chép</span>
                  )}
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <p className="break-all text-[10px] text-stone-400">
                    Mã đối soát: {shipment.clientOrderCode}
                  </p>

                  {shipment.clientOrderCode && (
                    <button type="button"
                      onClick={() => void copyCode(shipment.clientOrderCode, clientKey)}
                      aria-label="Sao chép mã đối soát" title="Sao chép mã đối soát"
                      className="text-stone-400 hover:text-[#9a7b3c]">
                      <Copy size={12} />
                    </button>
                  )}

                  {copiedKey === clientKey && (
                    <span className="text-[10px] text-emerald-600">Đã sao chép</span>
                  )}
                </div>
              </div>

              <AdminShipmentBadge status={shipment.status} />
            </header>

            {/* Thông tin tài chính và kích thước kiện hàng */}
            <dl className="mt-4 grid grid-cols-2 gap-4 rounded-lg bg-[#f6f2e9] p-4 sm:grid-cols-3">
              <ShipmentInfo label="Phí vận chuyển">{formatPrice(shipment.shippingFee)}</ShipmentInfo>
              <ShipmentInfo label="Tiền thu hộ (COD)">{formatPrice(shipment.codAmount)}</ShipmentInfo>
              <ShipmentInfo label="Giá trị bảo hiểm">{formatPrice(shipment.insuranceValue)}</ShipmentInfo>
              <ShipmentInfo label="Trọng lượng">{shipment.weight} g</ShipmentInfo>
              <ShipmentInfo label="Kích thước">{shipment.length} × {shipment.width} × {shipment.height} cm</ShipmentInfo>
              <ShipmentInfo label="Dự kiến giao hàng">{formatDate(shipment.expectedDeliveryAt)}</ShipmentInfo>
            </dl>

            {/* Thông tin trạng thái và các mốc thời gian vận chuyển */}
            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <ShipmentInfo label="Trạng thái GHN">{shipment.providerStatus || '—'}</ShipmentInfo>
              <ShipmentInfo label="Thời gian tạo">{formatDate(shipment.createdAt)}</ShipmentInfo>
              <ShipmentInfo label="Đồng bộ lần cuối">{formatDate(shipment.lastSyncedAt)}</ShipmentInfo>

              {shipment.pickedUpAt && <ShipmentInfo label="Đã lấy hàng">{formatDate(shipment.pickedUpAt)}</ShipmentInfo>}
              {shipment.deliveredAt && <ShipmentInfo label="Đã giao hàng">{formatDate(shipment.deliveredAt)}</ShipmentInfo>}
              {shipment.returnedAt && <ShipmentInfo label="Đã hoàn hàng">{formatDate(shipment.returnedAt)}</ShipmentInfo>}
              {shipment.cancelledAt && <ShipmentInfo label="Đã hủy lúc">{formatDate(shipment.cancelledAt)}</ShipmentInfo>}
            </dl>

            {/* Cảnh báo khi kết quả GHN chưa được xác định */}
            {(reconciliation || expired) && (
              <ReconciliationInfo shipment={shipment} />
            )}

            {/* Thông báo khi thao tác tạo/hủy vẫn đang xử lý */}
            {processing && !expired && !reconciliation && (
              <p className="mt-3 flex items-center gap-2 rounded-md bg-blue-50 p-3 text-[11px] text-blue-700">
                <LoaderCircle size={14} className="animate-spin" />
                Đang chờ kết quả xử lý từ GHN.
              </p>
            )}

            {/* Hiển thị nguyên nhân lỗi hoặc thông tin cần kiểm tra */}
            {shipment.failureReason && !reconciliation && !expired && (
              <p role="alert" className="mt-3 break-words rounded-md bg-amber-50 p-3 text-[11px] text-amber-700">
                {shipment.status === 'CREATE_FAILED'
                  ? 'Vận đơn chưa được tạo thành công.'
                  : 'Vận đơn còn thông tin cần kiểm tra.'}
              </p>
            )}

            {/* Hiển thị kết quả xử lý đối soát đã được ghi nhận */}
            {shipment.reconciliationResolvedAt && !reconciliation && (
              <div className="mt-4 rounded-lg border border-emerald-100 bg-emerald-50 p-3">
                <p className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 size={16} /> Đã giải quyết đối soát
                </p>

                <dl className="mt-3 grid grid-cols-2 gap-3">
                  <ShipmentInfo label="Thời gian xử lý">
                    {formatDate(shipment.reconciliationResolvedAt)}
                  </ShipmentInfo>
                  <ShipmentInfo label="Người xử lý">
                    {shipment.reconciliationResolvedBy || '—'}
                  </ShipmentInfo>

                  {shipment.reconciliationNote && (
                    <div className="col-span-2">
                      <ShipmentInfo label="Ghi chú xử lý">
                        {shipment.reconciliationNote}
                      </ShipmentInfo>
                    </div>
                  )}
                </dl>

                {shipment.status === 'CREATE_FAILED' && (
                  <p className="mt-3 text-[11px] text-emerald-700">
                    Có thể tạo vận đơn mới nếu đơn hàng vẫn đủ điều kiện.
                  </p>
                )}
              </div>
            )}

            {/* Thao tác vận đơn dành cho người có quyền quản lý */}
            {canManage && (allowSync || allowCancel || allowResolve) && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                {allowSync && (
                  <button type="button" disabled={isSubmitting} onClick={() => onSync(shipment)}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-stone-300 px-4 text-[11px] font-semibold text-[#0f1f3d] hover:bg-[#f6f2e9] disabled:opacity-50">
                    <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
                    {syncing ? 'Đang đồng bộ...' : 'Đồng bộ GHN'}
                  </button>
                )}

                {allowResolve && (
                  <button type="button" disabled={isSubmitting} onClick={() => onResolve(shipment)}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#0f1f3d] px-4 text-[11px] font-semibold text-white hover:bg-[#1b3052] disabled:opacity-50">
                    {resolving
                      ? <LoaderCircle size={14} className="animate-spin" />
                      : <ClipboardCheck size={14} />}
                    {resolving ? 'Đang xử lý...' : 'Xử lý đối soát'}
                  </button>
                )}

                {allowCancel && (
                  <button type="button" disabled={isSubmitting} onClick={() => onCancel(shipment)}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-red-200 px-4 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
                    <CircleX size={14} />
                    {cancelling ? 'Đang hủy...' : 'Hủy vận đơn'}
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}