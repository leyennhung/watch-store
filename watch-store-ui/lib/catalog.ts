import type { Product } from '@/types/watch';
import { allProducts } from './products';

export type Accessory = { id: string; name: string; tag: string; blurb: string; price: number };

// Phụ kiện chưa có trong DB — thay bằng bảng accessories khi có.
export const ACCESSORIES: Accessory[] = [
  { id: 'acc-winder', name: 'Hộp Xoay Cơ Tự Động 4 Ngăn', tag: 'Chăm sóc bộ máy', blurb: 'Giữ bộ máy luôn được lên cót, tương thích các calibre tự động.', price: 30_400_000 },
  { id: 'acc-strap', name: 'Bộ Dây Da Caramel Thủ Công', tag: 'Mặt hàng thủ công', blurb: 'Da thuộc thủ công, khóa gập theo chuẩn của nhà sản xuất.', price: 16_500_000 },
  { id: 'acc-cloth', name: 'Khăn Lau Tơ Vệ Sinh Đồng Hồ', tag: 'Chăm sóc hằng ngày', blurb: 'Sợi tơ mịn không xước, dùng cho vỏ và kính sapphire.', price: 3_050_000 },
];

export type Item =
  | { kind: 'watch'; p: Product; price: number }
  | { kind: 'acc'; a: Accessory; price: number };

export function getItem(id: string): Item | undefined {
  const p = allProducts.find((x) => x.id === id);
  if (p) return { kind: 'watch', p, price: Number(p.sale_price ?? p.original_price) };
  const a = ACCESSORIES.find((x) => x.id === id);
  return a ? { kind: 'acc', a, price: a.price } : undefined;
}

export type Service = { id: string; title: string; desc: string; badge: string; price: number; locked?: boolean };
export const SERVICES: Service[] = [
  // { id: 'engraving', title: 'Khắc chữ laser vi mô hoặc gia huy độc bản tại xưởng', desc: 'Nghệ nhân khắc thủ công mặt sau vỏ máy, tối đa 16 ký tự.', badge: 'Miễn phí hôm nay', price: 0 },
  { id: 'box', title: 'Hộp đựng & túi nhung du lịch', desc: 'Đóng gói theo chuẩn quà tặng cao cấp, kèm túi bảo quản.', badge: 'Tặng kèm', price: 0 },
  { id: 'dossier', title: 'Thẻ bảo hành', desc: 'Toàn bộ thông tin được lưu trữ cùng mã sản phẩm.', badge: 'Tích hợp sẵn', price: 0, locked: true },
];