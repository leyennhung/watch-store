'use client';

import { useId, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { useCustomerOrderReturnRequest } from '../hooks/useOrderReturnRequest';
import type { OrderDetailResponse } from '../types/order.type';
import { getReturnProgress, returnRequestStatusClasses } from '../utils/order-return-status';

type Props = ReturnType<typeof useCustomerOrderReturnRequest> & {
  order: OrderDetailResponse;
  isFormOpen: boolean;
  onFormOpenChange: (open: boolean) => void;
  disabled?: boolean;
};

export default function CustomerOrderReturnRequest({
  order, request, create, isFormOpen, onFormOpenChange, disabled = false,
}: Props) {
  const formId = useId();
  const [reason, setReason] = useState('');
  const [pickupConfirmed, setPickupConfirmed] = useState(false);
  const canRequest = order.status === 'DELIVERED' || order.status === 'COMPLETED';
  const canSubmit = pickupConfirmed && reason.trim().length > 0
    && !create.isPending && !disabled && !request.isFetching;

  if (!canRequest && !request.data) return null;

  function closeForm() {
    onFormOpenChange(false);
    setReason('');
    setPickupConfirmed(false);
    create.reset();
  }

  return (
    <div className="mt-3 space-y-3">
      {request.isPending && <p role="status" className="text-xs text-stone-500">Đang tải yêu cầu trả hàng…</p>}
      {request.isError && <p role="alert" className="text-xs text-red-700">Không tải được yêu cầu trả hàng.</p>}
      {request.data && (
        <div className="overflow-hidden rounded-lg border border-stone-200">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 p-3">
            <h3 className="flex items-center gap-2 text-xs font-semibold text-[#0f1f3d]">
              <RotateCcw size={15} aria-hidden="true" />
              Yêu cầu hoàn hàng
            </h3>
            <p role="status" className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${returnRequestStatusClasses[request.data.status]}`}>
              {getReturnProgress(request.data)}
            </p>
          </div>
          <dl className="space-y-3 p-3 text-sm">
            {request.data.returnTrackingCode && (
              <div>
                <dt className="text-xs font-semibold text-stone-600">Mã vận đơn hoàn GHN</dt>
                <dd className="mt-1 break-all font-mono">{request.data.returnTrackingCode}</dd>
              </div>
            )}
            <div className="rounded-md bg-stone-50 p-3">
              <dt className="text-xs font-semibold text-stone-600">Lý do của bạn</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-[#0f1f3d]">
                {request.data.reason}
              </dd>
            </div>
            {request.data.reviewNote && (
              <div className="rounded-md border-l-2 border-[#d8c8a5] bg-[#f8f5ee] p-3">
                <dt className="text-xs font-semibold text-[#634d27]">
                  {request.data.status === 'REJECTED'
                    ? 'Lý do cửa hàng từ chối'
                    : 'Hướng dẫn từ cửa hàng'}
                </dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-[#0f1f3d]">
                  {request.data.reviewNote}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}
      {request.isSuccess && !request.data && canRequest && (
        <>
          <button type="button" disabled={create.isPending || (!isFormOpen && (disabled || request.isFetching))}
            aria-expanded={isFormOpen} aria-controls={isFormOpen ? formId : undefined}
            onClick={() => isFormOpen ? closeForm() : onFormOpenChange(true)}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-stone-300 text-xs font-semibold text-[#0f1f3d] hover:bg-stone-50 disabled:opacity-50">
            <RotateCcw size={16} /> Yêu cầu hoàn hàng
          </button>
          {isFormOpen && (
            <form id={formId} className="space-y-2 rounded-md border border-stone-200 p-3"
              onSubmit={event => {
                event.preventDefault();
                if (canSubmit) {
                  create.mutate({ reason: reason.trim() }, {
                    onSuccess: () => {
                      onFormOpenChange(false);
                      setReason('');
                      setPickupConfirmed(false);
                    },
                  });
                }
              }}>
              <p className="rounded-md bg-stone-50 p-2 text-xs text-stone-700">
                GHN sẽ lấy hàng tại địa chỉ nhận của đơn: {order.recipient.fullAddress}
              </p>
              <label className="flex items-start gap-2 text-xs text-stone-700">
                <input type="checkbox" checked={pickupConfirmed} disabled={create.isPending}
                  onChange={event => setPickupConfirmed(event.target.checked)} required />
                Tôi xác nhận GHN có thể lấy hàng tại địa chỉ trên.
              </label>
              <label className="block text-xs font-medium text-stone-700">
                Lý do trả toàn bộ đơn
                <textarea
                  className="mt-1 block w-full rounded-md border border-stone-300 p-2"
                  value={reason}
                  onChange={event => setReason(event.target.value)}
                  maxLength={255}
                  disabled={create.isPending}
                  required
                />
              </label>
              <button type="submit" disabled={!canSubmit}
                className="rounded-md bg-[#0f1f3d] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">
                {create.isPending ? 'Đang gửi…' : 'Gửi yêu cầu'}
              </button>
              {create.isError && <p role="alert" className="text-xs text-red-700">{create.error.message}</p>}
            </form>
          )}
        </>
      )}
    </div>
  );
}
