package com.watchstore.chat.enums;

/**
 * Trạng thái hội thoại hỗ trợ.
 *
 * <ul>
 *     <li>WAITING: chưa có nhân viên phụ trách.</li>
 *     <li>IN_PROGRESS: đã có nhân viên phụ trách.</li>
 *     <li>RESOLVED: đã xử lý; khách nhắn lại sẽ mở lại, quá 72 giờ sẽ tự đóng.</li>
 *     <li>CLOSED: kết thúc, chỉ đọc.</li>
 * </ul>
 */
public enum ConversationStatus {
    WAITING,
    IN_PROGRESS,
    RESOLVED,
    CLOSED;

    /** Hội thoại còn "mở" với khách hàng (mỗi khách chỉ có tối đa một). */
    public boolean isOpen() {
        return this != CLOSED;
    }
}
