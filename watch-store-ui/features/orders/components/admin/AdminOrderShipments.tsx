'use client';

import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { PackageCheck, Truck, Plus, RefreshCw, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import { adminOrderKeys } from '../../hooks/useAdminOrders';
import { adminOrderSerialKeys } from '../../hooks/useAdminOrderSerials';

import {
  canCreateShipment, canCancelShipment, getShipmentCreateBlockedReason,
  getExpectedCodAmount, getReservedSerialQuantity,
} from '../../utils/order-policy';

import { useAdminShipments } from '@/features/shipping/hooks/useAdminShipments';
import { useAdminShipmentActions } from '@/features/shipping/hooks/useAdminShipmentActions';
import { getShipmentResultMessage, hasBlockingShipment, canSyncShipment } from '@/features/shipping/utils/shipment-status';

import type { ShipmentActionResponse, ShipmentCreateRequest } from '@/features/shipping/types/shipment.type';

import AdminShipmentList from '@/features/shipping/components/admin/AdminShipmentList';
import AdminShipmentCreateDialog from '@/features/shipping/components/admin/AdminShipmentCreateDialog';
import AdminShipmentCancelDialog from '@/features/shipping/components/admin/AdminShipmentCancelDialog';
import { formatOrderDate } from '../../utils/order-format';

type Props = {
  userId: string;
  order: AdminOrderDetailResponse;
  canManage: boolean;
  orderFetching?: boolean;
};

type Feedback = {
  type: 'success' | 'warning' | 'error';
  message: string;
};

// Tích hợp chức năng quản lý vận đơn vào trang chi tiết đơn hàng.
export default function AdminOrderShipments({
  userId, order, canManage, orderFetching = false,
}: Props) {
  const queryClient = useQueryClient();
  const actionLock = useRef(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  // Lấy danh sách vận đơn đầy đủ từ API Shipping.
  const {
    data: shipments = [], isLoading, isError, isFetching, refetch,
  } = useAdminShipments(userId, order.orderId);

  // Đồng bộ cache Order và Serial sau khi thay đổi vận đơn.
  async function refreshOrderData() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(userId, order.orderId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.stats(userId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderSerialKeys.user(userId) }),
    ]);
  }

  // Khởi tạo các mutation quản lý vận đơn.
  const {
    createShipment, syncShipment, cancelShipment, isSubmitting, resetActions,
  } = useAdminShipmentActions(userId, order.orderId, refreshOrderData);

  // Chặn thao tác khi dữ liệu Order hoặc Shipment chưa được cập nhật.
  const dataReady = !isLoading && !isError && !isFetching && !orderFetching;

  // Kiểm tra Backend đã ghi nhận bàn giao của đơn hàng.
    const handoverCompleted = Boolean(order.shippedAt) &&
    ['SHIPPING', 'DELIVERED', 'COMPLETED', 'RETURNING', 'RETURNED'].includes(order.status);

    // Kiểm tra Backend đã ghi nhận giao hàng thành công.
    const deliveryCompleted =
      Boolean(order.deliveredAt) &&
      ['DELIVERED', 'COMPLETED'].includes(order.status) &&
      order.shipments.some(shipment =>
        shipment.provider === 'GHN' &&
        shipment.status === 'DELIVERED' &&
        Boolean(shipment.deliveredAt)
      );
      
    // Kiểm tra đơn hàng đang có vận đơn chặn nghiệp vụ.
const hasActiveShipment = hasBlockingShipment(order.shipments) ||
  hasBlockingShipment(shipments);

  // Kiểm tra cả dữ liệu Order và danh sách Shipment để tránh tạo trùng.
  const allowCreate = canManage && dataReady &&
    canCreateShipment(order) && !hasBlockingShipment(shipments);

  const blockedReason = getShipmentCreateBlockedReason(order) ||
    (hasBlockingShipment(shipments) ? 'Đơn hàng đang có vận đơn cần xử lý.' : null);

  const selectedShipment = shipments.find(item => item.shipmentId === cancelId);
  const reservedQuantity = getReservedSerialQuantity(order);

  // Kiểm tra điều kiện hủy dựa trên dữ liệu Order và Shipment mới nhất.
  function allowCancel(shipment: ShipmentActionResponse): boolean {
    return canManage && dataReady && canCancelShipment(order, shipment);
  }

  // Mở hộp thoại tạo vận đơn và xóa kết quả thao tác cũ.
  function openCreate() {
    if (!allowCreate || isSubmitting || actionLock.current) return;

    resetActions();
    setFeedback(null);
    setCreateOpen(true);
  }

  // Đóng hộp thoại tạo vận đơn khi không có request đang xử lý.
  function closeCreate() {
    if (isSubmitting || actionLock.current) return;

    setCreateOpen(false);
    createShipment.reset();
  }

  // Gửi yêu cầu tạo vận đơn và xử lý kết quả nghiệp vụ từ Backend.
  async function handleCreate(payload: ShipmentCreateRequest) {
    if (!allowCreate || isSubmitting || actionLock.current) return;

    actionLock.current = true;
    setFeedback(null);

    try {
      const result = await createShipment.mutateAsync(payload);

      setFeedback(getShipmentResultMessage(result, 'create'));
      setCreateOpen(false);
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Không thể tạo vận đơn.',
      });

      // Đóng dialog để người dùng kiểm tra lại trạng thái trước khi thử tiếp.
      setCreateOpen(false);
    } finally {
      actionLock.current = false;
    }
  }

  // Đồng bộ trạng thái vận đơn từ GHN và cập nhật dữ liệu liên quan.
  async function handleSync(shipment: ShipmentActionResponse) {
    if (!canManage || !dataReady || !canSyncShipment(shipment) ||
        isSubmitting || actionLock.current) return;

    actionLock.current = true;
    setFeedback(null);
    resetActions();

    try {
      const result = await syncShipment.mutateAsync(shipment.shipmentId);
      setFeedback(getShipmentResultMessage(result, 'sync'));
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Không thể đồng bộ vận đơn.',
      });
    } finally {
      actionLock.current = false;
    }
  }

  // Mở hộp thoại xác nhận hủy vận đơn được lựa chọn.
  function openCancel(shipment: ShipmentActionResponse) {
    if (!allowCancel(shipment) || isSubmitting || actionLock.current) return;

    resetActions();
    setFeedback(null);
    setCancelId(shipment.shipmentId);
  }

  // Đóng hộp thoại hủy vận đơn.
  function closeCancel() {
    if (isSubmitting || actionLock.current) return;

    setCancelId(null);
    cancelShipment.reset();
  }

  // Gửi yêu cầu hủy vận đơn và kiểm tra kết quả thực tế từ GHN.
  async function handleCancel() {
    if (!selectedShipment || !allowCancel(selectedShipment) ||
        isSubmitting || actionLock.current) return;

    actionLock.current = true;
    setFeedback(null);

    try {
      const result = await cancelShipment.mutateAsync(selectedShipment.shipmentId);

      setFeedback(getShipmentResultMessage(result, 'cancel'));
      setCancelId(null);
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Không thể hủy vận đơn.',
      });
      setCancelId(null);
    } finally {
      actionLock.current = false;
    }
  }

  // Tải lại dữ liệu nội bộ, không tự động gửi yêu cầu đồng bộ GHN.
  async function handleRefresh() {
    if (isSubmitting || actionLock.current) return;

    await Promise.allSettled([refetch(), refreshOrderData()]);
  }

  const feedbackClass = feedback?.type === 'success'
    ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
    : feedback?.type === 'warning'
      ? 'border-amber-100 bg-amber-50 text-amber-700'
      : 'border-red-100 bg-red-50 text-red-700';

  const FeedbackIcon = feedback?.type === 'success'
    ? CheckCircle2 : feedback?.type === 'warning' ? AlertTriangle : AlertCircle;

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      {/* Tiêu đề khu vực quản lý vận đơn */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#f6f2e9] text-[#9a7b3c]">
            <Truck size={23} strokeWidth={1.6} />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a7b3c]">Vận chuyển</p>
            <h2 className="font-display text-xl text-[#0f1f3d]">Quản Lý Vận Đơn</h2>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void handleRefresh()}
            disabled={isFetching || isSubmitting || orderFetching}
            title="Tải lại dữ liệu vận đơn" aria-label="Tải lại dữ liệu vận đơn"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-stone-300 text-stone-500 hover:bg-[#f6f2e9] disabled:opacity-50">
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
          </button>

          {canManage && order.status === 'CONFIRMED' && (
            <button type="button" onClick={openCreate} disabled={!allowCreate || isSubmitting}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-[#0f1f3d] px-4 text-[11px] font-semibold text-white hover:bg-[#1b3052] disabled:cursor-not-allowed disabled:opacity-50">
              <Plus size={16} /> Tạo vận đơn GHN
            </button>
          )}
        </div>
      </header>

      {/* Thông tin giao hàng thành công */}
      {deliveryCompleted ? (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50 p-4">
          <PackageCheck size={22} className="shrink-0 text-emerald-600" />

          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-800">
              Giao hàng thành công
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
              GHN đã xác nhận giao thành công {order.totalQuantity} sản phẩm
              đến khách hàng.
            </p>

            {order.deliveredAt && (
              <p className="mt-1 text-[11px] text-emerald-700">
                Thời gian ghi nhận: {formatOrderDate(order.deliveredAt)}
              </p>
            )}

            {order.paymentMethod === 'COD' &&
              order.paymentStatus === 'PAID' && (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                  <CheckCircle2 size={14} className="shrink-0" />
                  Thanh toán COD đã được hệ thống ghi nhận.
                </p>
            )}

            {order.paymentMethod === 'COD' &&
              order.paymentStatus !== 'PAID' && (
                <p className="mt-2 text-[11px] text-amber-700">
                  Thanh toán COD chưa được ghi nhận.
                  Cần kiểm tra lại dữ liệu đồng bộ.
                </p>
            )}
          </div>
        </div>
      ) : handoverCompleted && (
        /* Thông tin bàn giao và xuất kho */
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50 p-4">
          <PackageCheck size={22} className="shrink-0 text-emerald-600" />

          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-800">
              Đã ghi nhận bàn giao và xuất kho
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
              Hệ thống đã ghi nhận xuất kho {order.totalQuantity} sản phẩm
              khi bàn giao cho đơn vị vận chuyển.
            </p>
          </div>
        </div>
      )}


      {/* Tiến độ chuẩn bị sản phẩm trước khi tạo vận đơn */}
      {canManage && order.status === 'CONFIRMED' && !hasActiveShipment && (
        <div className="mt-4 rounded-lg bg-[#f6f2e9] p-3">
          <div className="flex justify-between gap-3 text-xs">
            <span className="font-medium text-stone-600">Tiến độ phân bổ serial</span>
            <span className="font-semibold text-[#0f1f3d]">{reservedQuantity}/{order.totalQuantity}</span>
          </div>

          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
            <div className="h-full rounded-full bg-[#9a7b3c] transition-all"
              style={{ width: `${Math.min(100, reservedQuantity / Math.max(1, order.totalQuantity) * 100)}%` }} />
          </div>

          {blockedReason && <p className="mt-2 text-[11px] text-amber-700">{blockedReason}</p>}
        </div>
      )}

      {/* Kết quả thao tác tạo, đồng bộ hoặc hủy vận đơn */}
      {feedback && (
        <div role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`mt-4 flex items-start gap-2 rounded-md border p-3 text-xs ${feedbackClass}`}>
          <FeedbackIcon size={16} className="shrink-0" />
          <p className="break-words">{feedback.message}</p>
        </div>
      )}

      {/* Trạng thái tải danh sách vận đơn */}
      <div className="mt-5">
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-40 animate-pulse rounded-lg bg-stone-100" />
            <div className="h-24 animate-pulse rounded-lg bg-stone-100" />
          </div>
        ) : isError ? (
          <div role="alert" className="rounded-lg border border-red-100 bg-red-50 p-4 text-center">
            <AlertCircle size={24} className="mx-auto text-red-500" />
            <p className="mt-2 text-xs text-red-700">Không thể tải danh sách vận đơn.</p>
            <button type="button" onClick={() => void handleRefresh()} disabled={isFetching}
              className="mt-3 text-xs font-semibold text-red-700 underline disabled:opacity-50">
              Thử lại
            </button>
          </div>
        ) : (
          <AdminShipmentList shipments={shipments} canManage={canManage}
            isSubmitting={isSubmitting || !dataReady}
            syncingId={syncShipment.isPending ? syncShipment.variables : undefined}
            cancellingId={cancelShipment.isPending ? cancelShipment.variables : undefined}
            canCancel={allowCancel} onSync={shipment => void handleSync(shipment)} onCancel={openCancel} />
        )}
      </div>

      {/* Hộp thoại tạo vận đơn */}
      {createOpen && (
        <AdminShipmentCreateDialog orderCode={order.orderCode}
          totalQuantity={order.totalQuantity} codAmount={getExpectedCodAmount(order)}
          canCreate={allowCreate} isSubmitting={isSubmitting}
          error={createShipment.error?.message} onClose={closeCreate}
          onConfirm={payload => void handleCreate(payload)} />
      )}

      {/* Hộp thoại hủy vận đơn */}
      {selectedShipment && (
        <AdminShipmentCancelDialog shipment={selectedShipment}
          canCancel={allowCancel(selectedShipment)} isSubmitting={isSubmitting}
          error={cancelShipment.error?.message} onClose={closeCancel}
          onConfirm={() => void handleCancel()} />
      )}
    </section>
  );
}