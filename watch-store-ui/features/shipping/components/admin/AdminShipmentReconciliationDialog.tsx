'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle, ClipboardCheck, LoaderCircle, X,
} from 'lucide-react';

import type {
  ShipmentActionResponse, ShipmentReconciliationRequest,
  ShipmentReconciliationResolution,
} from '../../types/shipment.type';

import {
  canLinkExistingShipment, canConfirmShipmentNotCreated,
  canApplyReconciliationResolution, getShipmentOperationLabel,
  SHIPMENT_RECONCILIATION_MIN_NOT_FOUND,
} from '../../utils/shipment-status';

type Props = {
  shipment: ShipmentActionResponse;
  canResolve: boolean;
  isSubmitting: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: (payload: ShipmentReconciliationRequest) => void;
};

const REASON_MAX_LENGTH = 500;
const TRACKING_CODE_MAX_LENGTH = 100;

// Hộp thoại xử lý đối soát vận đơn trên GHN Sandbox.
export default function AdminShipmentReconciliationDialog({
  shipment, canResolve, isSubmitting, error, onClose, onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [resolution, setResolution] = useState<ShipmentReconciliationResolution | ''>('');
  const [trackingCode, setTrackingCode] = useState('');
  const [reason, setReason] = useState('');
  const [verified, setVerified] = useState(false);

  // Kiểm tra các phương án xử lý được phép thực hiện.
  const allowLink = canLinkExistingShipment(shipment);
  const allowConfirmNotCreated = canConfirmShipmentNotCreated(shipment);

  const normalizedTrackingCode = trackingCode.trim();
  const normalizedReason = reason.trim();

  // Chỉ gửi request khi đã xác minh và nhập đầy đủ thông tin.
  const canSubmit = canResolve && !isSubmitting && verified &&
    resolution !== '' &&
    canApplyReconciliationResolution(shipment, resolution) &&
    normalizedReason.length > 0 &&
    normalizedReason.length <= REASON_MAX_LENGTH &&
    (resolution !== 'LINK_EXISTING' ||
      (normalizedTrackingCode.length > 0 &&
        normalizedTrackingCode.length <= TRACKING_CODE_MAX_LENGTH));

  // Mở native dialog và đóng khi component được unmount.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  // Xóa xác nhận cũ khi thay đổi phương án xử lý.
  function handleResolutionChange(value: ShipmentReconciliationResolution) {
    setResolution(value);
    setTrackingCode('');
    setVerified(false);
  }

  // Gửi yêu cầu xử lý đối soát đến Backend.
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit || !resolution) return;

    onConfirm({
      resolution,
      ...(resolution === 'LINK_EXISTING'
        ? { trackingCode: normalizedTrackingCode } : {}),
      reason: normalizedReason,
      verifiedInSandbox: verified,
    });
  }

  return (
    <dialog ref={dialogRef}
      onCancel={event => {
        event.preventDefault();
        if (!isSubmitting) onClose();
      }}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-stone-200 bg-white p-0 shadow-xl backdrop:bg-black/40">

      {/* Tiêu đề hộp thoại xử lý đối soát */}
      <header className="flex items-start justify-between gap-3 border-b border-stone-200 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#f6f2e9] text-[#9a7b3c]">
            <ClipboardCheck size={23} strokeWidth={1.6} />
          </div>
          <div>
            <h2 className="font-display text-xl text-[#0f1f3d]">Xử Lý Đối Soát</h2>
            <p className="mt-1 text-[11px] text-stone-500">Xác minh vận đơn trên GHN Sandbox</p>
          </div>
        </div>

        <button type="button" onClick={onClose} disabled={isSubmitting}
          aria-label="Đóng hộp thoại"
          className="rounded-md p-1 text-stone-400 hover:bg-stone-100 disabled:opacity-50">
          <X size={20} />
        </button>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="space-y-4 p-5">

          {/* Thông tin vận đơn cần xác minh */}
          <dl className="grid grid-cols-2 gap-3 rounded-lg bg-[#f6f2e9] p-3 text-xs">
            <div className="col-span-2">
              <dt className="text-[10px] text-stone-500">Mã tham chiếu</dt>
              <dd className="mt-1 break-all font-medium text-[#0f1f3d]">
                {shipment.clientOrderCode}
              </dd>
            </div>

            <div>
              <dt className="text-[10px] text-stone-500">Thao tác cần đối soát</dt>
              <dd className="mt-1 font-medium text-[#0f1f3d]">
                {getShipmentOperationLabel(shipment)}
              </dd>
            </div>

            <div>
              <dt className="text-[10px] text-stone-500">Số lần không tìm thấy</dt>
              <dd className="mt-1 font-medium text-[#0f1f3d]">
                {shipment.consecutiveNotFound ?? 0}
              </dd>
            </div>
          </dl>

          {/* Cảnh báo rủi ro khi xử lý đối soát thủ công */}
          <div className="flex items-start gap-2 rounded-md border border-amber-100 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800">
            <AlertTriangle size={17} className="shrink-0" />
            <p>
              Chỉ thực hiện sau khi đã kiểm tra đúng cửa hàng và mã tham chiếu
              trên GHN Sandbox. Xác nhận sai có thể dẫn đến tạo trùng vận đơn.
            </p>
          </div>

          {/* Lựa chọn phương án xử lý đối soát */}
          <fieldset disabled={isSubmitting || !canResolve} className="space-y-2">
            <legend className="mb-2 text-xs font-semibold text-[#0f1f3d]">
              Kết quả kiểm tra trên GHN
            </legend>

            <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${
              resolution === 'LINK_EXISTING'
                ? 'border-[#9a7b3c] bg-[#f6f2e9]' : 'border-stone-200'
            } ${!allowLink ? 'cursor-not-allowed opacity-50' : ''}`}>
              <input type="radio" name="resolution" value="LINK_EXISTING"
                checked={resolution === 'LINK_EXISTING'} disabled={!allowLink}
                onChange={() => handleResolutionChange('LINK_EXISTING')}
                className="mt-0.5 accent-[#9a7b3c]" />

              <span>
                <span className="block text-xs font-semibold text-[#0f1f3d]">
                  Đã tìm thấy vận đơn
                </span>
                <span className="mt-1 block text-[11px] leading-relaxed text-stone-500">
                  Nhập mã vận đơn để Backend xác minh và khôi phục thông tin.
                </span>
              </span>
            </label>

            <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${
              resolution === 'CONFIRM_NOT_CREATED'
                ? 'border-[#9a7b3c] bg-[#f6f2e9]' : 'border-stone-200'
            } ${!allowConfirmNotCreated ? 'cursor-not-allowed opacity-50' : ''}`}>
              <input type="radio" name="resolution" value="CONFIRM_NOT_CREATED"
                checked={resolution === 'CONFIRM_NOT_CREATED'}
                disabled={!allowConfirmNotCreated}
                onChange={() => handleResolutionChange('CONFIRM_NOT_CREATED')}
                className="mt-0.5 accent-[#9a7b3c]" />

              <span>
                <span className="block text-xs font-semibold text-[#0f1f3d]">
                  Xác nhận vận đơn chưa được tạo
                </span>
                <span className="mt-1 block text-[11px] leading-relaxed text-stone-500">
                  Kết thúc đối soát và cho phép tạo vận đơn mới nếu đủ điều kiện.
                </span>

                {!allowConfirmNotCreated && (
                  <span className="mt-1 block text-[10px] text-amber-700">
                    Cần đủ điều kiện nghiệp vụ và ít nhất {SHIPMENT_RECONCILIATION_MIN_NOT_FOUND}
                    {' '}lần liên tiếp không tìm thấy vận đơn.
                  </span>
                )}
              </span>
            </label>
          </fieldset>

          {/* Nhập mã vận đơn đã tìm thấy trên GHN */}
          {resolution === 'LINK_EXISTING' && (
            <label className="block">
              <span className="text-xs font-semibold text-[#0f1f3d]">Mã vận đơn GHN</span>
              <input type="text" value={trackingCode} disabled={isSubmitting}
                maxLength={TRACKING_CODE_MAX_LENGTH}
                onChange={event => {
                  setTrackingCode(event.target.value);
                  setVerified(false);
                }}
                placeholder="Nhập mã vận đơn GHN"
                className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2.5 text-xs outline-none focus:border-[#9a7b3c]" />
            </label>
          )}

          {/* Ghi nhận lý do và căn cứ xử lý đối soát */}
          <label className="block">
            <span className="text-xs font-semibold text-[#0f1f3d]">Ghi chú xử lý</span>
            <textarea rows={3} value={reason} disabled={isSubmitting}
              maxLength={REASON_MAX_LENGTH}
              onChange={event => {
                setReason(event.target.value);
                setVerified(false);
              }}
              placeholder="Nhập kết quả kiểm tra và căn cứ xác minh..."
              className="mt-2 w-full resize-none rounded-md border border-stone-300 p-3 text-xs outline-none focus:border-[#9a7b3c]" />
            <span className="mt-1 block text-right text-[10px] text-stone-400">
              {reason.length}/{REASON_MAX_LENGTH}
            </span>
          </label>

          {/* Xác nhận đã kiểm tra độc lập trên GHN Sandbox */}
          <label className="flex items-start gap-2 rounded-md bg-stone-50 p-3">
            <input type="checkbox" checked={verified}
              disabled={isSubmitting || !canResolve || !resolution}
              onChange={event => setVerified(event.target.checked)}
              className="mt-0.5 accent-[#9a7b3c]" />
            <span className="text-[11px] leading-relaxed text-stone-600">
              Tôi đã kiểm tra độc lập trên GHN Sandbox, xác nhận đúng cửa hàng,
              mã tham chiếu và chịu trách nhiệm về kết quả đối soát.
            </span>
          </label>

          {!canResolve && (
            <p role="alert" className="text-xs text-amber-700">
              Vận đơn không còn đủ điều kiện xử lý hoặc dữ liệu đang được cập nhật.
            </p>
          )}

          {error && (
            <p role="alert" className="break-words rounded-md bg-red-50 p-3 text-xs text-red-700">
              {error}
            </p>
          )}
        </div>

        {/* Thao tác xác nhận hoặc đóng hộp thoại */}
        <footer className="flex justify-end gap-2 border-t border-stone-200 p-4">
          <button type="button" onClick={onClose} disabled={isSubmitting}
            className="h-10 rounded-md border border-stone-300 px-4 text-xs font-semibold text-stone-600 hover:bg-stone-50 disabled:opacity-50">
            Đóng
          </button>

          <button type="submit" disabled={!canSubmit}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#0f1f3d] px-4 text-xs font-semibold text-white hover:bg-[#1b3052] disabled:cursor-not-allowed disabled:opacity-50">
            {isSubmitting
              ? <LoaderCircle size={15} className="animate-spin" />
              : <ClipboardCheck size={15} />}
            {isSubmitting ? 'Đang xử lý...' : 'Xác nhận đối soát'}
          </button>
        </footer>
      </form>
    </dialog>
  );
}