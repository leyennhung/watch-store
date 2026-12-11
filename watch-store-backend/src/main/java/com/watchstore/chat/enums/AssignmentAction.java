package com.watchstore.chat.enums;

/** Loại thao tác thay đổi nhân viên phụ trách. */
public enum AssignmentAction {
    /** Nhân viên tự tiếp nhận hội thoại đang chờ. */
    CLAIM,
    /** Quản lý/Admin phân công. */
    ASSIGN,
    /** Chuyển giao sang nhân viên khác. */
    TRANSFER,
    /** Trả hội thoại về hàng chờ. */
    RELEASE,
    /** Hệ thống trả về hàng chờ khi người phụ trách cũ không còn đủ điều kiện. */
    AUTO_RETURN
}
