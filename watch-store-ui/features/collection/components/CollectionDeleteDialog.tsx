import type { AdminCollection } from '../types/collection.type';

type Props = {
  collection: AdminCollection | null;
  busy: boolean;
  error: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function CollectionDeleteDialog({
  collection,
  busy,
  error,
  onClose,
  onConfirm,
}: Props) {
  if (!collection) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-collection-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2
          id="delete-collection-title"
          className="text-lg font-semibold text-stone-900"
        >
          Xóa bộ sưu tập?
        </h2>

        <p className="mt-3 text-sm leading-6 text-stone-600">
          Bạn có chắc muốn xóa bộ sưu tập{' '}
          <strong>{collection.name}</strong>?
        </p>

        <p className="mt-2 text-xs text-stone-500">
          Thao tác này không thể hoàn tác. Bộ sưu tập đang có
          sản phẩm sử dụng sẽ không thể xóa.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm text-white hover:bg-red-700 disabled:opacity-50"
          >
            {busy ? 'Đang xóa...' : 'Xóa bộ sưu tập'}
          </button>
        </div>
      </div>
    </div>
  );
}