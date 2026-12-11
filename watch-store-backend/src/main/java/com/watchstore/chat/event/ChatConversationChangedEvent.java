package com.watchstore.chat.event;

import com.watchstore.chat.enums.ChatEventType;
import com.watchstore.chat.enums.ConversationStatus;

import java.util.UUID;

/**
 * Hội thoại được tạo / phân công / chuyển giao / đổi trạng thái.
 *
 * @param previousAssigneeId người phụ trách trước thay đổi (để báo họ gỡ hội thoại khỏi danh sách)
 * @param previousStatus     trạng thái trước thay đổi (để cập nhật hàng chờ)
 */
public record ChatConversationChangedEvent(
        Long conversationId,
        ChatEventType type,
        UUID previousAssigneeId,
        ConversationStatus previousStatus
) {
}
