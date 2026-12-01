import Link from 'next/link';

export function OrderLoading() {
  return (
    <div className="space-y-4" role="status" aria-label="Đang tải đơn hàng">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="animate-pulse rounded-lg border border-gray-200 bg-white p-5">
          <div className="mb-5 h-4 w-48 rounded bg-gray-200" />

          <div className="flex gap-4">
            <div className="h-24 w-24 shrink-0 rounded bg-gray-100" />

            <div className="flex-1 space-y-3">
              <div className="h-4 w-3/4 rounded bg-gray-200" />
              <div className="h-3 w-1/2 rounded bg-gray-100" />
              <div className="h-3 w-24 rounded bg-gray-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrderError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-6 py-14 text-center">
      <h3 className="text-lg font-semibold text-gray-900">
        Không thể tải đơn hàng
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded bg-[#9a7b3c] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#826731]"
      >
        Thử lại
      </button>
    </div>
  );
}

export function OrderEmpty({ filtered = false }: { filtered?: boolean }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-6 py-16 text-center">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        className="mx-auto mb-5 h-16 w-16 text-gray-300"
        aria-hidden="true"
      >
        <path d="M5 7h14l1 14H4L5 7Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </svg>

      <h3 className="text-lg font-semibold text-gray-900">
        {filtered ? 'Không có đơn hàng phù hợp' : 'Bạn chưa có đơn hàng'}
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        {filtered
          ? 'Không tìm thấy đơn hàng thuộc trạng thái này.'
          : 'Các đơn hàng của bạn sẽ được hiển thị tại đây.'}
      </p>

      {!filtered && (
        <Link
          href="/products"
          className="mt-6 inline-block rounded bg-[#9a7b3c] px-6 py-3 text-sm font-medium text-white hover:bg-[#826731]"
        >
          Tiếp tục mua sắm
        </Link>
      )}
    </div>
  );
}