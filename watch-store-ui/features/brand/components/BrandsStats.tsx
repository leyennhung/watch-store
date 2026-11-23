
import StatCard from '@/components/admin/StatCard';
import type { Brand } from '../types/brand.type';

type Props = {
  brands: Brand[];
};

export default function BrandsStats({ brands }: Props) {
  const total = brands.length;
  const active = brands.filter(b => b.status === 'ACTIVE').length;
  const hidden = brands.filter(b => b.status === 'INACTIVE');

  const countries = new Set(
    brands
      .map(b => b.country?.trim().toLowerCase())
      .filter(Boolean)
  ).size;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Tổng số thương hiệu"
        value={total}
        unit="thương hiệu"
        foot="Tổng thương hiệu trong hệ thống"
      />

      <StatCard
        label="Đang hoạt động / Hiển thị"
        value={active}
        unit="thương hiệu"
        foot={
          hidden.length
            ? `${hidden.length} thương hiệu đang ẩn`
            : 'Tình trạng: tất cả đang hiển thị'
        }
      />

      <StatCard
        label="Quốc gia"
        value={countries}
        unit="quốc gia"
        foot="Số quốc gia có thương hiệu"
      />

      <StatCard
        label="Đang tạm ẩn"
        value={hidden.length}
        unit="thương hiệu"
        foot={
          hidden.length
            ? `Thương hiệu: ${hidden[0].name}`
            : 'Không có thương hiệu bị ẩn'
        }
      />
    </div>
  );
}
