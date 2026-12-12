type Props = {
  page: number;
  size: number;
  totalElements: number;
  onPageChange: (page: number) => void;
  admin?: boolean;
};

export default function OrderPagination({
  page,
  size,
  totalElements,
  onPageChange,
  admin = false,
}: Props) {
  const totalPages = Math.ceil(totalElements / size);

  if (totalPages <= 1) return null;

  return (
    <div data-admin-pagination={admin || undefined} className="flex flex-wrap items-center justify-between gap-4 py-5">
      <p className="text-sm text-gray-500">
        Hiển thị {page * size + 1}–{Math.min((page + 1) * size, totalElements)}
        {' '}trong {totalElements} đơn hàng
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
          className="rounded border border-gray-200 bg-white px-4 py-2 text-sm hover:border-[#9a7b3c] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Trước
        </button>

        <span className="px-3 text-sm font-medium">
          {page + 1} / {totalPages}
        </span>

        <button
          type="button"
          disabled={page >= totalPages - 1}
          onClick={() => onPageChange(page + 1)}
          className="rounded border border-gray-200 bg-white px-4 py-2 text-sm hover:border-[#9a7b3c] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Sau
        </button>
      </div>
    </div>
  );
}
