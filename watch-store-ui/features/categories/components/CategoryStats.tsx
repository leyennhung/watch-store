import type { AdminCategory } from '@/features/categories/types/category.type';
import StatCard from '@/components/admin/StatCard';

type Props = {
  categories: AdminCategory[];
};

export default function CategoryStats({ categories }: Props) {
  const roots = categories.filter(c => c.parentId === null).length;
  const children = categories.length - roots;

  const active = categories.filter(c => c.status === 'ACTIVE').length;
  const hidden = categories.filter(c => c.status === 'INACTIVE');

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Tổng số danh mục"
        value={categories.length}
        unit="danh mục"
        foot={`Phân cấp: ${roots} danh mục chính + ${children} mục con`}
      />

      <StatCard
        label="Đang hoạt động / Hiển thị"
        value={active}
        unit="danh mục"
        foot={
          hidden.length
            ? `${hidden.length} danh mục đang ẩn`
            : 'Tình trạng: tất cả đang hiển thị'
        }
      />

      <StatCard
        label="Danh mục chính"
        value={roots}
        unit="danh mục"
        foot={`Có ${children} danh mục con trực thuộc`}
      />

      <StatCard
        label="Đang tạm ẩn"
        value={hidden.length}
        unit="danh mục"
        foot={
          hidden.length
            ? `Danh mục: ${hidden[0].name}`
            : 'Không có danh mục bị ẩn'
        }
      />
    </div>
  );
}