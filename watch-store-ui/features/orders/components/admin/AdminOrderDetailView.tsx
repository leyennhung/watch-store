'use client';

import Link from 'next/link';
import { ArrowLeft, RefreshCw, ClipboardList, AlertCircle } from 'lucide-react';
import { useAdminOrderDetail } from '../../hooks/useAdminOrderDetail';
import { formatOrderDate } from '../../utils/order-format';
import { AdminOrderBadge, AdminPaymentBadge } from './AdminOrderBadge';
import { AdminOrderInfo } from './AdminOrderSection';
import AdminOrderProcess from './AdminOrderProcess';
import AdminOrderItems from './AdminOrderItems';
import AdminOrderCosts from './AdminOrderCosts';
import AdminOrderAudit from './AdminOrderAudit';
import AdminOrderSidebar from './AdminOrderSidebar';
import AdminOrderActions from './AdminOrderActions';
import AdminOrderShipments from './AdminOrderShipments';
import AdminOrderRefundAction from './AdminOrderRefundAction';
import AdminCustomerReturnRequest from './AdminCustomerReturnRequest';

type Props = {
  userId: string;
  orderId: string;
  canManage: boolean;
  isAdmin?: boolean;
};

// Kiểm tra môi trường có cho phép xử lý đối soát GHN Sandbox hay không.
const IS_GHN_SANDBOX = process.env.NEXT_PUBLIC_GHN_SANDBOX_ENABLED === 'true';

// Hiển thị chi tiết và quản lý toàn bộ nghiệp vụ của đơn hàng.
export default function AdminOrderDetailView({
  userId, orderId, canManage, isAdmin = false,
}: Props) {
  const { data: order, isLoading, isError, isFetching, refetch } =
    useAdminOrderDetail(userId, orderId);

  // Chỉ Admin có quyền quản lý mới được xử lý đối soát thủ công trên Sandbox.
  const canResolveReconciliation = canManage && isAdmin && IS_GHN_SANDBOX;

  console.log('[RECONCILIATION PERMISSION]', {
    canManage,
    isAdmin,
    isGhnSandbox: IS_GHN_SANDBOX,
    canResolveReconciliation,
  });

  const backLink = (
    <Link href="/admin/orders"
      className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-[#9a7b3c]">
      <ArrowLeft size={15} /> Quay lại danh sách đơn hàng
    </Link>
  );

  // Hiển thị skeleton trong quá trình tải chi tiết đơn hàng.
  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        {backLink}
        <div className="h-44 animate-pulse rounded-xl border border-stone-200 bg-white" />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            {[150, 280, 180].map(h => (
              <div key={h} style={{ height: h }}
                className="animate-pulse rounded-xl border border-stone-200 bg-white" />
            ))}
          </div>

          <div className="space-y-5">
            {[250, 200].map(h => (
              <div key={h} style={{ height: h }}
                className="animate-pulse rounded-xl border border-stone-200 bg-white" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Hiển thị lỗi khi không thể tải dữ liệu hoặc không có quyền truy cập.
  if (isError || !order) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        {backLink}

        <section role="alert" className="rounded-xl border border-stone-200 bg-white p-12 text-center">
          <AlertCircle size={36} strokeWidth={1.5} className="mx-auto text-red-500" />
          <h2 className="mt-3 font-display text-xl text-[#0f1f3d]">
            Không thể tải chi tiết đơn hàng
          </h2>
          <p className="mt-2 text-xs text-stone-500">
            Đơn hàng không tồn tại, kết nối gặp lỗi hoặc bạn không có quyền truy cập.
          </p>

          <button type="button" onClick={() => void refetch()} disabled={isFetching}
            className="mt-4 rounded-md bg-[#0f1f3d] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50">
            {isFetching ? 'Đang tải lại...' : 'Thử lại'}
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Breadcrumb */}
      <header>
        <p className="break-all text-[11px] text-stone-500">
          ADMIN / <Link href="/admin/orders" className="hover:underline">QUẢN LÝ ĐƠN HÀNG</Link>
          {' / '}<b className="text-[#9a7b3c]">CHI TIẾT ĐƠN HÀNG</b>
        </p>
        <div className="mt-3">{backLink}</div>
      </header>

      {/* Thông tin tổng quan */}
      <section className="rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#f6f2e9] text-[#9a7b3c]">
              <ClipboardList size={25} strokeWidth={1.6} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a7b3c]">
                Đơn hàng
              </p>
              <h1 className="mt-1 font-display text-2xl text-[#0f1f3d] sm:text-3xl">
                Chi Tiết Đơn Hàng
              </h1>
              <p className="mt-1 break-all text-sm font-semibold text-[#9a7b3c]">
                #{order.orderCode}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <AdminOrderBadge status={order.status} />
                <AdminPaymentBadge status={order.paymentStatus} />
              </div>
            </div>
          </div>

          <button type="button" onClick={() => void refetch()} disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-md border border-stone-300 px-4 py-2.5 text-[11px] font-semibold text-[#0f1f3d] hover:bg-[#f6f2e9] disabled:opacity-50">
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
            {isFetching ? 'Đang cập nhật...' : 'Đồng bộ dữ liệu'}
          </button>
        </div>

        <dl className="mt-5 grid gap-4 rounded-lg bg-[#f6f2e9] p-4 sm:grid-cols-2 lg:grid-cols-3">
          <AdminOrderInfo label="Thời gian đặt hàng">{formatOrderDate(order.createdAt)}</AdminOrderInfo>
          <AdminOrderInfo label="Cập nhật lần cuối">{formatOrderDate(order.updatedAt)}</AdminOrderInfo>
          <AdminOrderInfo label="Tổng số sản phẩm">{order.totalQuantity} sản phẩm</AdminOrderInfo>

          {order.status === 'PENDING_PAYMENT' && order.expiresAt && (
            <AdminOrderInfo label="Hạn thanh toán">{formatOrderDate(order.expiresAt)}</AdminOrderInfo>
          )}
        </dl>
      </section>

      {/* Bố cục chi tiết: nội dung chính và sidebar */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {/* Tiến trình xử lý đơn hàng */}
          <AdminOrderProcess order={order} />

          {/* Danh sách sản phẩm và phân bổ serial */}
          <AdminOrderItems userId={userId} order={order}
            canManage={canManage && !isFetching} />

          {/* Quản lý vận đơn và đồng bộ GHN */}
          <AdminOrderShipments key={`${userId}:${order.orderId}`}
            userId={userId} order={order} canManage={canManage}
            canResolveReconciliation={canResolveReconciliation}
            orderFetching={isFetching} />

          {/* Thông tin chi phí đơn hàng */}
          <AdminOrderCosts order={order} />

          {/* Lịch sử thay đổi trạng thái */}
          <AdminOrderAudit histories={order.statusHistory}
            isFetching={isFetching} onRefresh={() => void refetch()} />
        </div>

        <aside className="min-w-0 space-y-4">
          {/* Thao tác quản lý vòng đời đơn hàng */}
          {canManage && (
            <AdminOrderActions key={`${userId}:${order.orderId}`}
              userId={userId} order={order} canManage={canManage}
              orderFetching={isFetching} />
          )}

          {canManage && (
            <AdminCustomerReturnRequest key={`admin-return:${userId}:${order.orderId}`}
              userId={userId} order={order} orderFetching={isFetching} />
          )}

          {isAdmin && canManage &&
            (order.status === 'CANCELLED' || order.status === 'RETURNED') &&
            order.payments
              .filter(payment => payment.paymentMethod === 'VNPAY')
              .map(payment => (
                <AdminOrderRefundAction
                  key={payment.paymentId}
                  userId={userId}
                  orderId={order.orderId}
                  payment={payment}
                  orderFetching={isFetching}
                />
              ))}

          {/* Thông tin khách hàng, người nhận và thanh toán */}
          <AdminOrderSidebar order={order} />
        </aside>
      </div>
    </div>
  );
}
