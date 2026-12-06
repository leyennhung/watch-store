'use client';

import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  PackageCheck, Truck, Plus, RefreshCw, AlertCircle,
  CheckCircle2, AlertTriangle, RotateCcw, PackageOpen,
} from 'lucide-react';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import { adminOrderKeys } from '../../hooks/useAdminOrders';
import { adminOrderSerialKeys } from '../../hooks/useAdminOrderSerials';

import {
  canCreateShipment, canCancelShipment, getShipmentCreateBlockedReason,
  getExpectedCodAmount, getReservedSerialQuantity,
} from '../../utils/order-policy';

import { useAdminShipments } from '@/features/shipping/hooks/useAdminShipments';
import { useAdminShipmentActions } from '@/features/shipping/hooks/useAdminShipmentActions';
import {
  getShipmentResultMessage, hasBlockingShipment, canSyncShipment,
  needsShipmentReconciliation, canLinkExistingShipment,
  canApplyReconciliationResolution,
} from '@/features/shipping/utils/shipment-status';

import type {
  ShipmentActionResponse, ShipmentCreateRequest,
  ShipmentReconciliationRequest,
} from '@/features/shipping/types/shipment.type';
import AdminShipmentList from '@/features/shipping/components/admin/AdminShipmentList';
import AdminShipmentCreateDialog from '@/features/shipping/components/admin/AdminShipmentCreateDialog';
import AdminShipmentCancelDialog from '@/features/shipping/components/admin/AdminShipmentCancelDialog';
import { formatOrderDate } from '../../utils/order-format';
import AdminShipmentReconciliationDialog from '@/features/shipping/components/admin/AdminShipmentReconciliationDialog';

type Props = {
  userId: string;
  order: AdminOrderDetailResponse;
  canManage: boolean;
  canResolveReconciliation?: boolean;
  orderFetching?: boolean;
};

type Feedback = {
  type: 'success' | 'warning' | 'error';
  message: string;
};

// Tích hợp chức năng quản lý vận đơn vào trang chi tiết đơn hàng.
export default function AdminOrderShipments({
  userId, order, canManage, orderFetching = false, canResolveReconciliation = false,
}: Props) {
  const queryClient = useQueryClient();
  const actionLock = useRef(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [resolveId, setResolveId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  // Đồng bộ cache Order và Serial sau khi thay đổi vận đơn.
  async function refreshOrderData() {
    await Promise.allSettled([
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(userId, order.orderId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.stats(userId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderSerialKeys.user(userId) }),
    ]);
  }

  // Khởi tạo các mutation quản lý vận đơn.
  const {
    createShipment, syncShipment, cancelShipment,
    resolveReconciliation, isSubmitting, resetActions,
  } = useAdminShipmentActions(userId, order.orderId, refreshOrderData);

  // Kiểm tra có hộp thoại thao tác vận đơn đang mở hay không.
  const hasOpenDialog = createOpen || Boolean(cancelId) || Boolean(resolveId);

  // Lấy danh sách vận đơn đầy đủ từ API Shipping.
  const {
    data: shipments = [], isLoading, isError, isFetching, refetch,
  } = useAdminShipments(
    userId, order.orderId, true,
    !isSubmitting && !hasOpenDialog &&
      !['COMPLETED', 'CANCELLED', 'EXPIRED', 'RETURNED'].includes(order.status),
  );

  // Chặn thao tác khi dữ liệu Order hoặc Shipment chưa được cập nhật.
  const dataReady = !isLoading && !isError && !isFetching && !orderFetching;

  // Đồng bộ dữ liệu Order khi Scheduler thay đổi trạng thái vận đơn.
  const shipmentSnapshotRef = useRef<string | null>(null);

  const shipmentSnapshot = JSON.stringify(
    shipments.map(shipment => ({
      shipmentId: shipment.shipmentId,
      status: shipment.status,
      trackingCode: shipment.trackingCode,
      pickedUpAt: shipment.pickedUpAt,
      deliveredAt: shipment.deliveredAt,
      returnedAt: shipment.returnedAt,
      cancelledAt: shipment.cancelledAt,
    })).sort((a, b) => a.shipmentId.localeCompare(b.shipmentId)),
  );

  useEffect(() => {
    if (isLoading || isError || isFetching) return;

    const previous = shipmentSnapshotRef.current;
    shipmentSnapshotRef.current = shipmentSnapshot;

    if (previous === shipmentSnapshot) return;

    // Cập nhật các khu vực nghiệp vụ khi trạng thái vận đơn thay đổi.
    void Promise.allSettled([
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(userId, order.orderId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.stats(userId) }),
      queryClient.invalidateQueries({ queryKey: adminOrderSerialKeys.user(userId) }),
    ]);
  }, [
    shipmentSnapshot, isLoading, isError, isFetching,
    queryClient, userId, order.orderId,
  ]);

  // Kiểm tra trạng thái nghiệp vụ của đơn hàng.
    const isReturning = order.status === 'RETURNING';
    const isReturned = order.status === 'RETURNED';
    const isReturnFlow = isReturning || isReturned;

    // Kiểm tra Backend đã ghi nhận bàn giao và xuất kho.
    const handoverCompleted = Boolean(order.shippedAt) &&
      ['SHIPPING', 'DELIVERED', 'COMPLETED', 'RETURNING', 'RETURNED'].includes(order.status);

    // Kiểm tra Backend đã ghi nhận giao hàng thành công.
    const deliveryCompleted = Boolean(order.deliveredAt) &&
      ['DELIVERED', 'COMPLETED'].includes(order.status) &&
      order.shipments.some(shipment =>
        shipment.provider === 'GHN' &&
        shipment.status === 'DELIVERED' &&
        Boolean(shipment.deliveredAt),
      );

    // Tìm vận đơn đã được GHN xác nhận hoàn hàng.
    const returnedShipment = order.shipments.find(shipment =>
      shipment.provider === 'GHN' &&
      shipment.status === 'RETURNED' &&
      Boolean(shipment.returnedAt),
    );

    // Kiểm tra vận đơn đang hoàn hàng.
    const returningShipment = order.shipments.find(shipment =>
      shipment.provider === 'GHN' &&
      shipment.status === 'RETURNING',
    );

    // Kiểm tra vận đơn giao hàng thất bại.
    const deliveryFailed = order.status === 'SHIPPING' &&
      order.shipments.some(shipment => shipment.status === 'DELIVERY_FAILED');

    // Kiểm tra vận đơn đang chặn nghiệp vụ Order.
    const hasActiveShipment = hasBlockingShipment(order.shipments) ||
      hasBlockingShipment(shipments);
      
  // Kiểm tra cả dữ liệu Order và danh sách Shipment để tránh tạo trùng.
  const allowCreate = canManage && dataReady &&
    canCreateShipment(order) && !hasBlockingShipment(shipments);

  const blockedReason = getShipmentCreateBlockedReason(order) ||
    (hasBlockingShipment(shipments) ? 'Đơn hàng đang có vận đơn cần xử lý.' : null);

  const selectedShipment = shipments.find(item => item.shipmentId === cancelId);
  const reservedQuantity = getReservedSerialQuantity(order);

  // Lấy vận đơn đang được lựa chọn để xử lý đối soát.
  const selectedReconciliation = shipments.find(item => item.shipmentId === resolveId);

  // Kiểm tra đơn hàng còn vận đơn chưa xác định được kết quả GHN.
  const hasReconciliation = shipments.some(needsShipmentReconciliation);

  // Kiểm tra điều kiện xử lý đối soát thủ công.
  function allowResolve(shipment: ShipmentActionResponse): boolean {
    const allowed = canManage && canResolveReconciliation && dataReady &&
      order.status === 'CONFIRMED' &&
      !order.shippedAt && !order.deliveredAt &&
      !order.completedAt && !order.cancelledAt &&
      canLinkExistingShipment(shipment);

    console.log('[RECONCILIATION POLICY]', {
      canManage,
      canResolveReconciliation,
      dataReady,
      orderStatus: order.status,
      shippedAt: order.shippedAt,
      deliveredAt: order.deliveredAt,
      completedAt: order.completedAt,
      cancelledAt: order.cancelledAt,
      shipmentStatus: shipment.status,
      pendingOperation: shipment.pendingOperation,
      reconciliationRequired: shipment.reconciliationRequired,
      manualReviewRequired: shipment.manualReviewRequired,
      trackingCode: shipment.trackingCode,
      canLinkExisting: canLinkExistingShipment(shipment),
      allowed,
    });

    return allowed;
  }

  // Kiểm tra điều kiện hủy dựa trên dữ liệu Order và Shipment mới nhất.
  function allowCancel(shipment: ShipmentActionResponse): boolean {
    return canManage && dataReady && canCancelShipment(order, shipment);
  }

  // Mở hộp thoại tạo vận đơn và xóa kết quả thao tác cũ.
  function openCreate() {
    if (!allowCreate || isSubmitting || actionLock.current || hasOpenDialog) return;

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
    isSubmitting || actionLock.current || hasOpenDialog) return;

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
   if (!allowCancel(shipment) || isSubmitting || actionLock.current || hasOpenDialog) return;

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

  // Mở hộp thoại xử lý đối soát vận đơn được lựa chọn.
function openResolve(shipment: ShipmentActionResponse) {
  if (!allowResolve(shipment) || isSubmitting ||
      actionLock.current || hasOpenDialog) return;

  resetActions();
  setFeedback(null);
  setResolveId(shipment.shipmentId);
}

// Đóng hộp thoại xử lý đối soát khi không có request đang thực hiện.
function closeResolve() {
  if (isSubmitting || actionLock.current) return;

  setResolveId(null);
  resolveReconciliation.reset();
}

  // Gửi yêu cầu xử lý đối soát và cập nhật dữ liệu liên quan.
  async function handleResolve(payload: ShipmentReconciliationRequest) {
    if (!selectedReconciliation || !allowResolve(selectedReconciliation) ||
        !canApplyReconciliationResolution(selectedReconciliation, payload.resolution) ||
        !payload.verifiedInSandbox || !payload.reason.trim() ||
        isSubmitting || actionLock.current) return;

    actionLock.current = true;
    setFeedback(null);

    try {
      const result = await resolveReconciliation.mutateAsync({
        shipmentId: selectedReconciliation.shipmentId,
        payload,
      });

      setFeedback(getShipmentResultMessage(result, 'resolve'));
      setResolveId(null);
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error
          ? error.message : 'Không thể xử lý đối soát vận đơn.',
      });

      // Giữ dialog để Admin kiểm tra lỗi và điều chỉnh thông tin.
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

      {/* Đơn hàng đã hoàn tất kiểm nhận */}
      {isReturned ? (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50 p-4">
          <PackageCheck size={22} className="shrink-0 text-emerald-600" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald-800">
              Đã hoàn tất kiểm nhận hàng hoàn
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
              Cửa hàng đã kiểm nhận hàng hoàn. Sản phẩm được xử lý theo
              kết quả kiểm nhận của từng serial.
            </p>

            {returnedShipment?.returnedAt && (
              <p className="mt-1 text-[11px] text-emerald-700">
                GHN hoàn hàng: {formatOrderDate(returnedShipment.returnedAt)}
              </p>
            )}

            {order.paymentStatus === 'REFUND_PENDING' && (
              <p className="mt-2 text-[11px] font-medium text-amber-700">
                Đang chờ xử lý hoàn tiền cho khách hàng.
              </p>
            )}

            {order.paymentStatus === 'REFUNDED' && (
              <p className="mt-2 text-[11px] font-medium text-emerald-700">
                Đã hoàn tiền cho khách hàng.
              </p>
            )}

            {order.paymentMethod === 'COD' && order.paymentStatus === 'CANCELLED' && (
              <p className="mt-2 text-[11px] text-emerald-700">
                Thanh toán COD đã hủy, không phát sinh hoàn tiền.
              </p>
            )}
          </div>
        </div>

      ) : isReturning && returnedShipment ? (
        /* GHN đã hoàn hàng nhưng cửa hàng chưa kiểm nhận */
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-purple-100 bg-purple-50 p-4">
          <PackageOpen size={22} className="shrink-0 text-purple-600" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-purple-800">
              GHN đã hoàn hàng — Chờ kiểm nhận
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-purple-700">
              GHN đã xác nhận hoàn hàng về cửa hàng. Chưa thực hiện nhập
              lại kho cho đến khi hoàn tất kiểm nhận từng serial.
            </p>
            <p className="mt-1 text-[11px] text-purple-700">
              Thời gian hoàn hàng: {formatOrderDate(returnedShipment.returnedAt)}
            </p>

            {canManage && (
              <p className="mt-2 text-[11px] font-medium text-purple-800">
                Thực hiện kiểm nhận tại khu vực Thao tác đơn hàng.
              </p>
            )}
          </div>
        </div>

      ) : isReturning ? (
        /* GHN đang vận chuyển hàng hoàn */
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-orange-100 bg-orange-50 p-4">
          <RotateCcw size={22} className="shrink-0 text-orange-600" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-orange-800">
              Đang hoàn hàng về cửa hàng
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-orange-700">
              Chờ GHN xác nhận hoàn hàng. Chưa nhập lại kho hoặc xử lý
              hoàn tiền thông qua nghiệp vụ kiểm nhận.
            </p>

            {returningShipment?.trackingCode && (
              <p className="mt-1 text-[11px] text-orange-700">
                Mã vận đơn: {returningShipment.trackingCode}
              </p>
            )}
          </div>
        </div>

      ) : deliveryFailed ? (
        /* Giao hàng thất bại, chưa xác định hoàn hàng */
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-100 bg-amber-50 p-4">
          <AlertTriangle size={22} className="shrink-0 text-amber-600" />
          <div>
            <p className="text-xs font-semibold text-amber-800">
              Giao hàng thất bại
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-amber-700">
              GHN có thể tiếp tục giao lại hoặc hoàn hàng. Hàng vẫn
              được ghi nhận đã xuất kho, chưa thực hiện nhập lại kho.
            </p>
          </div>
        </div>

      ) : deliveryCompleted ? (
        /* Đơn hàng đã giao thành công */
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
            <p className="mt-1 text-[11px] text-emerald-700">
              Thời gian ghi nhận: {formatOrderDate(order.deliveredAt)}
            </p>

            {order.paymentMethod === 'COD' && (
              order.paymentStatus === 'PAID' ? (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                  <CheckCircle2 size={14} className="shrink-0" />
                  Thanh toán COD đã được hệ thống ghi nhận.
                </p>
              ) : (
                <p className="mt-2 text-[11px] text-amber-700">
                  Thanh toán COD chưa được ghi nhận. Cần kiểm tra lại dữ liệu.
                </p>
              )
            )}
          </div>
        </div>

      ) : handoverCompleted && !isReturnFlow && (
        /* Đơn hàng đã bàn giao và xuất kho */
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50 p-4">
          <PackageCheck size={22} className="shrink-0 text-emerald-600" />
          <div>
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

      {/* Cảnh báo đơn hàng đang bị chặn do vận đơn cần đối soát */}
    {hasReconciliation && (
      <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
        <AlertTriangle size={22} className="shrink-0 text-amber-600" />

        <div className="min-w-0">
          <p className="text-xs font-semibold text-amber-800">
            Đơn hàng có vận đơn cần đối soát
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-amber-700">
            Chưa xác định được kết quả xử lý từ GHN. Không thể tạo vận đơn mới,
            hủy đơn hàng hoặc thay đổi serial cho đến khi vận đơn được xử lý.
          </p>

          {shipments.some(shipment =>
            needsShipmentReconciliation(shipment) && shipment.manualReviewRequired,
          ) && (
            <p className="mt-2 text-[11px] font-medium text-amber-800">
              Đã dừng đối soát tự động đối với vận đơn cần kiểm tra thủ công.
              Vui lòng liên hệ Admin để xử lý.
            </p>
          )}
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
          <AdminShipmentList
              shipments={shipments}
              canManage={canManage}
              isSubmitting={isSubmitting || !dataReady || hasOpenDialog}
              syncingId={syncShipment.isPending ? syncShipment.variables : undefined}
              cancellingId={cancelShipment.isPending ? cancelShipment.variables : undefined}
              resolvingId={resolveReconciliation.isPending
                ? resolveReconciliation.variables?.shipmentId : undefined}
              canCancel={allowCancel}
              canResolve={allowResolve}
              onSync={shipment => void handleSync(shipment)}
              onCancel={openCancel}
              onResolve={openResolve}
            />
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

      {/* Hộp thoại xử lý đối soát vận đơn */}
      {selectedReconciliation && (
        <AdminShipmentReconciliationDialog
          key={selectedReconciliation.shipmentId}
          shipment={selectedReconciliation}
          canResolve={allowResolve(selectedReconciliation)}
          isSubmitting={isSubmitting}
          error={resolveReconciliation.error?.message}
          onClose={closeResolve}
          onConfirm={payload => void handleResolve(payload)}
        />
      )}
    </section>
  );
}