
import type { AdminMovement } from '../types/movement.type';

type Props = {
  movement: AdminMovement | null;
  busy: boolean;
  error: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function MovementDeleteDialog({
  movement,
  busy,
  error,
  onClose,
  onConfirm,
}: Props) {
  if (!movement) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-movement-title"
        aria-describedby="delete-movement-description"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2
          id="delete-movement-title"
          className="font-display text-2xl text-[#0f1f3d]"
        >
          Xóa Bộ Máy?
        </h2>

        <p
          id="delete-movement-description"
          className="mt-3 text-sm leading-6 text-stone-600"
        >
          Bạn có chắc muốn xóa bộ máy{' '}
          <strong>{movement.name}</strong>?
        </p>

        <p className="mt-2 text-xs leading-5 text-stone-500">
          Thao tác này không thể hoàn tác. Bộ máy đang có
          sản phẩm sử dụng sẽ không thể xóa.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded bg-red-50 px-3 py-2.5 text-xs text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2 text-[11px] font-semibold uppercase tracking-wider">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded border border-stone-300 px-4 py-2.5 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="rounded bg-red-600 px-5 py-2.5 text-white hover:bg-red-700 disabled:opacity-50"
          >
            {busy ? 'Đang xóa…' : 'Xóa bộ máy'}
          </button>
        </div>
      </div>
    </div>
  );
}
