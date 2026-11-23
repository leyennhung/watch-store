
import type { AdminCollection } from '../types/collection.type';
import StatCard from '@/components/admin/StatCard';

type Props = {
  collections: AdminCollection[];
};

export default function CollectionsStats({ collections }: Props) {
  const total = collections.length;
  const active = collections.filter(c => c.status === 'ACTIVE').length;
  const hidden = collections.filter( c => c.status === 'INACTIVE');
  const brands = new Set( collections.map(c => c.brandId)).size;

  const activeBrands = new Set(
    collections
      .filter(c => c.status === 'ACTIVE')
      .map(c => c.brandId)
  ).size;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Tổng số bộ sưu tập"
        value={total}
        unit="bộ sưu tập"
        foot={`Thuộc ${brands} thương hiệu`}
      />

      <StatCard
        label="Đang hoạt động / Hiển thị"
        value={active}
        unit="bộ sưu tập"
        foot={
          hidden.length
            ? `${hidden.length} bộ sưu tập đang ẩn`
            : 'Tình trạng: tất cả đang hiển thị'
        }
      />

      <StatCard
        label="Thương hiệu"
        value={brands}
        unit="thương hiệu"
        foot={`${activeBrands} thương hiệu có bộ sưu tập đang hiển thị`}
      />

      <StatCard
        label="Đang tạm ẩn"
        value={hidden.length}
        unit="bộ sưu tập"
        foot={
          hidden.length
            ? `Bộ sưu tập: ${hidden[0].name}`
            : 'Không có bộ sưu tập bị ẩn'
        }
      />
    </div>
  );
}
