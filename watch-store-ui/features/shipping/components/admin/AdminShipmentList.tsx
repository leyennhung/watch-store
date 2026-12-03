'use client';

import { useEffect, useState } from 'react';
import { Truck, RefreshCw, CircleX, AlertTriangle, LoaderCircle, Copy } from 'lucide-react';
import type { ShipmentActionResponse } from '../../types/shipment.type';
import {
  canSyncShipment, needsShipmentReconciliation,
  isProcessingShipment, isShipmentOperationExpired,
} from '../../utils/shipment-status';
import AdminShipmentBadge from './AdminShipmentBadge';

type Props = {
  shipments: ShipmentActionResponse[];
  canManage: boolean;
  isSubmitting: boolean;
  syncingId?: string;
  cancellingId?: string;
  canCancel: (shipment: ShipmentActionResponse) => boolean;
  onSync: (shipment: ShipmentActionResponse) => void;
  onCancel: (shipment: ShipmentActionResponse) => void;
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

  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);
  const date = new Date(hasTimezone ? value : `${value}+07:00`);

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

// Hiển thị danh sách vận đơn và các thao tác vận chuyển khả dụng.
export default function AdminShipmentList({
  shipments, canManage, isSubmitting, syncingId, cancellingId,
  canCancel, onSync, onCancel,
}: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const hasProcessing = shipments.some(item => isProcessingShipment(item.status));

  // Cập nhật thời gian chờ để mở thao tác đối soát khi tạo/hủy bị gián đoạn.
  useEffect(() => {
    if (!hasProcessing) return;

    const timer = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, [hasProcessing]);

  // Sao chép mã vận đơn để Admin/Staff thuận tiện tra cứu.
  async function copyTrackingCode(shipment: ShipmentActionResponse) {
    if (!shipment.trackingCode) return;

    try {
      await navigator.clipboard.writeText(shipment.trackingCode);
      setCopiedId(shipment.shipmentId);
    } catch {
      setCopiedId(null);
    }
  }

  if (!shipments.length) {
    return (
      <div className="rounded-lg border border-dashed border-stone-300 py-9 text-center">
        <Truck size={30} strokeWidth={1.4} className="mx-auto text-stone-300" />
        <p className="mt-3 text-xs font-medium text-stone-600">Chưa có vận đơn</p>
        <p className="mt-1 text-[11px] text-stone-400">Thông tin vận chuyển sẽ xuất hiện sau khi tạo vận đơn.</p>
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

        const syncing = syncingId === shipment.shipmentId;
        const cancelling = cancellingId === shipment.shipmentId;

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
                    <button type="button" onClick={() => void copyTrackingCode(shipment)}
                      aria-label="Sao chép mã vận đơn" title="Sao chép mã vận đơn"
                      className="text-stone-400 hover:text-[#9a7b3c]">
                      <Copy size={14} />
                    </button>
                  )}
                  {copiedId === shipment.shipmentId && <span className="text-[10px] text-emerald-600">Đã sao chép</span>}
                </div>

                <p className="mt-1 break-all text-[10px] text-stone-400">
                  Mã đối soát: {shipment.clientOrderCode}
                </p>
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
              <div role="alert" className="mt-4 flex items-start gap-2 rounded-md border border-amber-100 bg-amber-50 p-3 text-[11px] text-amber-800">
                <AlertTriangle size={16} className="shrink-0" />
                <div>
                  <p className="font-semibold">Vận đơn cần đối soát</p>
                  <p className="mt-1 leading-relaxed">
                    Chưa xác định được kết quả xử lý từ GHN. Hãy đồng bộ vận đơn trước khi thực hiện các thao tác tiếp theo.
                  </p>
                </div>
              </div>
            )}

            {/* Thông báo khi thao tác tạo/hủy vẫn đang xử lý */}
            {processing && !expired && (
              <p className="mt-3 flex items-center gap-2 rounded-md bg-blue-50 p-3 text-[11px] text-blue-700">
                <LoaderCircle size={14} className="animate-spin" /> Đang chờ kết quả xử lý từ GHN.
              </p>
            )}

            {/* Hiển thị nguyên nhân lỗi hoặc thông tin cần kiểm tra */}
            {shipment.failureReason && (
              <p role="alert" className="mt-3 break-words rounded-md bg-amber-50 p-3 text-[11px] text-amber-700">
                {shipment.failureReason}
              </p>
            )}

            {/* Thao tác vận đơn dành cho người có quyền quản lý */}
            {canManage && (allowSync || allowCancel) && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                {allowSync && (
                  <button type="button" disabled={isSubmitting} onClick={() => onSync(shipment)}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-stone-300 px-4 text-[11px] font-semibold text-[#0f1f3d] hover:bg-[#f6f2e9] disabled:opacity-50">
                    <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
                    {syncing ? 'Đang đồng bộ...' : 'Đồng bộ GHN'}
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