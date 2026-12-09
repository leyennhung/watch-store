'use client';

import { useId, useState } from 'react';
import { AlertCircle, Check, LoaderCircle, PackageCheck, RefreshCw, RotateCcw, X } from 'lucide-react';
import { useAdminOrderReturnRequest } from '../../hooks/useOrderReturnRequest';
import type { AdminOrderDetailResponse } from '../../types/order-admin.type';
import type { OrderReturnRequestStatus } from '../../types/order.type';
import { formatOrderDate } from '../../utils/order-format';
import { getReturnProgress } from '../../utils/order-return-status';
import AdminOrderReturnDialog from './AdminOrderReturnDialog';

type Props = {
  userId: string;
  order: AdminOrderDetailResponse;
  orderFetching: boolean;
};

const buttonClass =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

const statusClasses: Record<OrderReturnRequestStatus, string> = {
  REQUESTED: 'bg-amber-50 text-amber-800 ring-amber-200',
  APPROVED: 'bg-sky-50 text-sky-800 ring-sky-200',
  REJECTED: 'bg-rose-50 text-rose-800 ring-rose-200',
  RECEIVED: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
};

export default function AdminCustomerReturnRequest({ userId, order, orderFetching }: Props) {
  const titleId = useId();
  const noteId = useId();
  const [note, setNote] = useState('');
  const [showInspection, setShowInspection] = useState(false);
  const { request, review, receive, sync } = useAdminOrderReturnRequest(userId, order.orderId);
  const data = request.data;

  if (request.isError) {
    return (
      <p role="alert" className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
        <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
        Không tải được yêu cầu trả hàng.
      </p>
    );
  }
  if (!data) return null;

  const delivered = order.status === 'DELIVERED' || order.status === 'COMPLETED';
  const busy = orderFetching || review.isPending || receive.isPending || sync.isPending;
  const canReview = !busy && note.trim().length > 0;
  const canReceive = order.status === 'RETURNING' && data.status === 'APPROVED'
    && data.returnShippingStatus === 'DELIVERED' && !orderFetching && !sync.isPending;

  return (
    <section aria-labelledby={titleId}
      className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <header className="border-b border-stone-200 bg-[#f8f5ee] px-4 py-4">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-[#80632e] ring-1 ring-[#e8dfcb]">
            <RotateCcw size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-lg leading-tight text-[#0f1f3d]">
              Yêu cầu hoàn hàng
            </h2>
            <p className="mt-1 text-xs text-stone-600">Đã gửi {formatOrderDate(data.createdAt)}</p>
          </div>
        </div>
        <p role="status" className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${statusClasses[data.status]}`}>
          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
          {getReturnProgress(data)}
        </p>
      </header>

      <div className="space-y-4 p-4">
        <dl className="space-y-3">
          {data.pickupAddress && (
            <div>
              <dt className="text-xs font-semibold text-stone-600">Điểm lấy hàng GHN</dt>
              <dd className="mt-1 break-words text-sm text-[#0f1f3d]">{data.pickupAddress}</dd>
            </div>
          )}
          {data.returnTrackingCode && (
            <div>
              <dt className="text-xs font-semibold text-stone-600">Mã vận đơn chiều trả</dt>
              <dd className="mt-1 break-all font-mono text-sm">{data.returnTrackingCode}</dd>
            </div>
          )}
          <div className="rounded-lg bg-stone-50 p-3">
            <dt className="text-xs font-semibold text-stone-600">Lý do của khách</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#0f1f3d]">
              {data.reason}
            </dd>
          </div>
          {data.reviewNote && (
            <div className="border-l-2 border-[#d8c8a5] pl-3">
              <dt className="text-xs font-semibold text-stone-600">
                {data.status === 'REJECTED' ? 'Lý do từ chối' : 'Hướng dẫn bàn giao'}
              </dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#0f1f3d]">
                {data.reviewNote}
              </dd>
            </div>
          )}
          {data.receivedAt && (
            <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs">
              <dt className="text-stone-600">Kiểm nhận lúc</dt>
              <dd className="font-medium text-[#0f1f3d]">{formatOrderDate(data.receivedAt)}</dd>
            </div>
          )}
        </dl>

        {data.status === 'REQUESTED' && (
          <div className="space-y-3 border-t border-stone-200 pt-4">
            <label className="block text-xs font-semibold text-[#0f1f3d]" htmlFor={noteId}>
              Ghi chú gửi khách
            </label>
            <div>
              <textarea
                id={noteId}
                className="block min-h-24 w-full resize-y rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-[#0f1f3d] outline-none placeholder:text-stone-500 focus-visible:border-[#9a7b3c] focus-visible:ring-2 focus-visible:ring-[#e8dfcb]"
                value={note}
                onChange={event => setNote(event.target.value)}
                placeholder="Nhập hướng dẫn bàn giao hoặc lý do từ chối"
                maxLength={255}
                disabled={review.isPending}
              />
              <p className="mt-1 text-right text-[11px] tabular-nums text-stone-500">{note.length}/255</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={`${buttonClass} bg-[#0f1f3d] text-white hover:bg-[#203556]`} disabled={!canReview || !delivered}
                onClick={() => review.mutate({ approved: true, note: note.trim() })}>
                {review.isPending && review.variables.approved
                  ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                  : <Check size={15} aria-hidden="true" />}
                Duyệt trả hàng
              </button>
              <button type="button" className={`${buttonClass} border border-rose-200 text-rose-700 hover:bg-rose-50`} disabled={!canReview}
                onClick={() => review.mutate({ approved: false, note: note.trim() })}>
                {review.isPending && !review.variables.approved
                  ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                  : <X size={15} aria-hidden="true" />}
                Từ chối
              </button>
            </div>
            {review.isError && (
              <p role="alert" className="rounded-lg bg-rose-50 p-3 text-xs text-rose-800">
                {review.error.message}
              </p>
            )}
          </div>
        )}

        {data.status === 'APPROVED' && data.returnShippingStatus &&
          data.returnShippingStatus !== 'DELIVERED' && (
            <button type="button"
              className={`${buttonClass} w-full border border-stone-300 text-[#0f1f3d] hover:bg-stone-50`}
              disabled={busy} onClick={() => sync.mutate()}>
              <RefreshCw size={15} className={sync.isPending ? 'animate-spin' : undefined} aria-hidden="true" />
              Đồng bộ vận đơn hoàn
            </button>
          )}

        {data.status === 'APPROVED' && !data.returnShippingStatus && delivered && (
          <button type="button" className={`${buttonClass} w-full bg-[#0f1f3d] text-white`}
            disabled={busy || !data.reviewNote}
            onClick={() => review.mutate({ approved: true, note: data.reviewNote ?? '' })}>
            Tạo vận đơn hoàn GHN
          </button>
        )}

        {(sync.isError || (data.status === 'APPROVED' && review.isError)) && (
          <p role="alert" className="rounded-lg bg-rose-50 p-3 text-xs text-rose-800">
            {sync.error?.message ?? review.error?.message}
          </p>
        )}

        {data.status === 'APPROVED' && data.returnShippingStatus === 'DELIVERED' && (
          <button type="button" className={`${buttonClass} w-full bg-[#0f1f3d] text-white hover:bg-[#203556]`} disabled={!canReceive || busy}
            onClick={() => { receive.reset(); setShowInspection(true); }}>
            <PackageCheck size={16} aria-hidden="true" />
            Kiểm nhận hàng hoàn tại kho
          </button>
        )}
      </div>

      {showInspection && data.status === 'APPROVED' && (
        <AdminOrderReturnDialog
          order={order}
          isSubmitting={receive.isPending}
          canReceive={canReceive}
          source="customer"
          error={receive.error?.message}
          onClose={() => setShowInspection(false)}
          onConfirm={input => {
            if (canReceive && !receive.isPending) {
              receive.mutate(input, { onSuccess: () => setShowInspection(false) });
            }
          }}
        />
      )}
    </section>
  );
}
