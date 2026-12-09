import type { InventoryProduct } from '@/features/inventory/types/inventory-admin.type';

interface Props {
  products: InventoryProduct[];
  totalProducts: number;
}

const number = (value: number) =>
  new Intl.NumberFormat('vi-VN').format(value);

function StatCard({
  label,
  value,
  detail,
  alert = false,
}: {
  label: string;
  value: string;
  detail: string;
  alert?: boolean;
}) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
        {label}
      </p>

      <p
        className={`mt-3 font-serif text-3xl ${
          alert ? 'text-red-600' : 'text-[#0f1f3d]'
        }`}
      >
        {value}
      </p>

      <p className="mt-2 text-xs text-stone-500">{detail}</p>
    </div>
  );
}

export default function InventoryStats({
  products,
  totalProducts,
}: Props) {
  const totalStock = products.reduce(
    (sum, product) => sum + product.totalStock,
    0,
  );

  const totalAvailable = products.reduce(
    (sum, product) => sum + product.totalAvailable,
    0,
  );

  const totalReserved = products.reduce(
    (sum, product) => sum + product.totalReserved,
    0,
  );

  const warningCount = products.filter(
    (product) => product.stockStatus !== 'OK',
  ).length;

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Tổng sản phẩm"
        value={number(totalProducts)}
        detail="Tổng số sản phẩm theo bộ lọc"
      />

      <StatCard
        label="Tổng tồn kho"
        value={number(totalStock)}
        detail="Số lượng tồn trên trang hiện tại"
      />

      <StatCard
        label="Tồn khả dụng"
        value={number(totalAvailable)}
        detail={`${number(totalReserved)} chiếc đang giữ chỗ`}
      />

      <StatCard
        label="Cảnh báo tồn kho"
        value={number(warningCount)}
        detail="Sản phẩm cần kiểm tra trên trang hiện tại"
        alert={warningCount > 0}
      />
    </div>
  );
}