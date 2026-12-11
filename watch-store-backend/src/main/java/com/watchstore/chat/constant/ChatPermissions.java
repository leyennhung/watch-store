package com.watchstore.chat.constant;

/**
 * Tên authority dùng cho chức năng chat, khớp với dữ liệu bảng permissions (V17, V46)
 * và cách JwtAuthenticationFilter hiện tại tạo authority (ROLE_ + role, permission giữ nguyên tên).
 * Đặt trong module chat để không phải sửa PermissionConstants dùng chung.
 */
public final class ChatPermissions {

    /** Tiếp nhận và trả lời hội thoại hỗ trợ khách hàng. */
    public static final String CUSTOMER_SUPPORT = "CUSTOMER_SUPPORT";

    /** Giám sát toàn bộ, phân công, đóng và mở lại hội thoại. */
    public static final String CUSTOMER_SUPPORT_MANAGE = "CUSTOMER_SUPPORT_MANAGE";

    public static final String ROLE_ADMIN = "ROLE_ADMIN";
    public static final String ROLE_CUSTOMER = "ROLE_CUSTOMER";

    /** Tên role ADMIN trong bảng roles (không có tiền tố ROLE_). */
    public static final String ADMIN_ROLE_NAME = "ADMIN";

    /** Quyền xem đơn hàng (dùng để quyết định hiển thị đơn hàng trong panel thông tin khách). */
    public static final String ORDER_READ = "ORDER_READ";
    public static final String ORDER_MANAGE = "ORDER_MANAGE";

    private ChatPermissions() {
    }
}
