/**
 * File : components/admin/inventory/InventoryGuide.tsx
 * Dùng tại: /admin/inventory (cột phải, khối "Quy trình kho & hướng dẫn")
 * Mô tả: Tóm tắt cách hệ thống tính tồn kho (một kho) để nhân viên thao tác đúng. Nội dung tĩnh.
 *
 * Thành phần:
 *  - InventoryGuide() : các thẻ hướng dẫn về phiếu nhập / xuất, giữ chỗ, giá vốn bình quân và tự động đổi trạng thái bán.
 */
const ITEMS = [
  { t: 'Phiếu chỉ ảnh hưởng tồn kho khi xác nhận', d: 'Lập phiếu chỉ tạo yêu cầu. Tồn kho thay đổi khi bấm “Xác nhận nhập / xuất kho”.' },
  { t: 'Giữ chỗ & bán hàng', d: 'Đơn đặt hàng giữ chỗ số lượng. Phiếu xuất lý do “Giao đơn hàng” sẽ giảm tồn và nhả giữ chỗ cùng lúc.' },
  { t: 'Xuất kho không phải bán hàng', d: 'Các lý do khác (trả nhà cung cấp, hao hụt) chỉ được xuất phần khả dụng, không động tới hàng đã giữ chỗ.' },
  { t: 'Giá vốn bình quân', d: 'Mỗi lần nhập, giá vốn được tính lại theo bình quân gia quyền giữa tồn hiện có và lô mới.' },
  { t: 'Tự động chuyển trạng thái bán', d: 'Khả dụng về 0 → sản phẩm đang bán chuyển “Hết hàng”; có hàng lại → trở về “Đang bán”.' },
];

export default function InventoryGuide() {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="font-display text-xl text-[#0f1f3d]">Quy Trình Kho &amp; Hướng Dẫn</h2>
      <ul className="mt-4 space-y-3">
        {ITEMS.map((i) => (
          <li key={i.t} className="rounded-lg bg-[#f6f2e9] p-3 text-xs">
            <b className="block text-[#0f1f3d]">{i.t}</b>
            <span className="text-[11px] leading-relaxed text-stone-600">{i.d}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}