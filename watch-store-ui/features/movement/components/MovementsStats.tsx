
import StatCard from '@/components/admin/StatCard';
import type { AdminMovement } from '../types/movement.type';

type Props = {
  movements: AdminMovement[];
};

export default function MovementsStats({ movements }: Props) {
  const total = movements.length;

  const automatic = movements.filter(
    movement => movement.type === 'AUTOMATIC'
  ).length;

  const quartz = movements.filter(
    movement => movement.type === 'QUARTZ'
  ).length;

  const manufacturers = new Set(
    movements
      .map(m => m.manufacturer?.trim().toLowerCase())
      .filter(Boolean)
  ).size;

  const movementTypes = new Set(
    movements.map(m => m.type)
  ).size;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Tổng số bộ máy"
        value={total}
        unit="bộ máy"
        foot="Tổng bộ máy trong hệ thống"
      />

      <StatCard
        label="Bộ máy tự động"
        value={automatic}
        unit="bộ máy"
        foot={`${quartz} bộ máy Quartz`}
      />

      <StatCard
        label="Nhà sản xuất"
        value={manufacturers}
        unit="nhà sản xuất"
        foot="Số nhà sản xuất khác nhau"
      />

      <StatCard
        label="Loại bộ máy"
        value={movementTypes}
        unit="loại"
        foot="Các loại bộ máy đang được quản lý"
      />
    </div>
  );
}
