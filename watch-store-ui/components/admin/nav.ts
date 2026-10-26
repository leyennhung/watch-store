export type NavItem = { href: string; label: string };
export const ADMIN_NAV: { group: string | null; items: NavItem[] }[] = [
    { group: null, items: [{ href: '/admin', label: 'Tổng Quan' }] },
    {
        group: 'Sản phẩm & tồn kho',
        items: [
            { href: '/admin/products', label: 'Quản Lý Sản Phẩm' },
            { href: '/admin/inventory', label: 'Quản Lý Kho' },
            { href: '/admin/categories', label: 'Quản lý danh mục' },
        ],
    },
    {
        group: 'Nghiệp vụ & khách hàng',
        items: [
            { href: '/admin/orders', label: 'Quản Lý Đơn Hàng' },
            { href: '/admin/customers', label: 'Khách Hàng' },
            { href: '/admin/consultants', label: 'Trò chuyện' },
            { href: '/admin/reports', label: 'Báo Cáo Doanh Thu' },
            // { href: '/admin/settings', label: 'Cấu Hình Hệ Thống' },
        ],
    },
];