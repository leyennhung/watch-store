package com.watchstore.chat.service;

import com.watchstore.chat.entity.ChatConversation;
import com.watchstore.chat.enums.ConversationStatus;
import com.watchstore.chat.exception.ChatErrorCode;
import com.watchstore.chat.exception.ChatException;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * Chính sách phân quyền theo TỪNG hội thoại (bổ sung cho @PreAuthorize ở controller).
 *
 * <ul>
 *     <li>CUSTOMER: chỉ hội thoại của chính mình.</li>
 *     <li>STAFF (CUSTOMER_SUPPORT): hội thoại WAITING (để tiếp nhận) và hội thoại mình đang phụ trách.</li>
 *     <li>CUSTOMER_SUPPORT_MANAGE / ADMIN (supervisor): tất cả hội thoại.</li>
 * </ul>
 *
 * Khi không được xem, luôn trả 404 (không phải 403) để không lộ việc hội thoại có tồn tại (chống IDOR).
 * Luôn được gọi sau khi đã load (và khóa nếu cần) bản ghi mới nhất từ DB.
 */
@Component
public class ChatAccessPolicy {

    public static final String ACTION_REPLY = "REPLY";
    public static final String ACTION_CLAIM = "CLAIM";
    public static final String ACTION_ASSIGN = "ASSIGN";
    public static final String ACTION_TRANSFER = "TRANSFER";
    public static final String ACTION_RELEASE = "RELEASE";
    public static final String ACTION_RESOLVE = "RESOLVE";
    public static final String ACTION_CLOSE = "CLOSE";
    public static final String ACTION_REOPEN = "REOPEN";

    public boolean canView(ChatActor actor, ChatConversation c) {
        if (actor.isCustomerContext()) {
            return Objects.equals(c.getCustomerId(), actor.userId());
        }
        return actor.isSupervisor()
                || c.getStatus() == ConversationStatus.WAITING
                || isAssignee(actor, c);
    }

    /** Ném 404 nếu người dùng không được xem hội thoại. */
    public void requireView(ChatActor actor, ChatConversation c) {
        if (!canView(actor, c)) {
            throw new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND);
        }
    }

    /**
     * Quyền gửi tin.
     * Khách: hội thoại của mình và chưa CLOSED (RESOLVED sẽ được mở lại).
     * Hỗ trợ: IN_PROGRESS và là người phụ trách hoặc supervisor; supervisor được trả lời hội thoại
     * WAITING (hệ thống tự gán cho họ trước khi lưu tin).
     */
    public boolean canSend(ChatActor actor, ChatConversation c) {
        if (actor.isCustomerContext()) {
            return canView(actor, c) && c.getStatus().isOpen();
        }
        if (c.getStatus() == ConversationStatus.IN_PROGRESS) {
            return isAssignee(actor, c) || actor.isSupervisor();
        }
        return c.getStatus() == ConversationStatus.WAITING && actor.isSupervisor();
    }

    public boolean canClaim(ChatActor actor, ChatConversation c) {
        return !actor.isCustomerContext()
                && c.getStatus() == ConversationStatus.WAITING
                && c.getAssignedStaff() == null;
    }

    public boolean canAssign(ChatActor actor, ChatConversation c) {
        return !actor.isCustomerContext() && actor.isSupervisor()
                && (c.getStatus() == ConversationStatus.WAITING || c.getStatus() == ConversationStatus.IN_PROGRESS);
    }

    /** STAFF chỉ chuyển giao hội thoại mình đang phụ trách; supervisor chuyển giao mọi hội thoại đang xử lý. */
    public boolean canTransfer(ChatActor actor, ChatConversation c) {
        return !actor.isCustomerContext()
                && c.getStatus() == ConversationStatus.IN_PROGRESS
                && (isAssignee(actor, c) || actor.isSupervisor());
    }

    public boolean canRelease(ChatActor actor, ChatConversation c) {
        return canTransfer(actor, c);
    }

    public boolean canResolve(ChatActor actor, ChatConversation c) {
        return canTransfer(actor, c);
    }

    public boolean canClose(ChatActor actor, ChatConversation c) {
        return !actor.isCustomerContext() && actor.isSupervisor() && c.getStatus() != ConversationStatus.CLOSED;
    }

    public boolean canReopen(ChatActor actor, ChatConversation c) {
        return !actor.isCustomerContext() && actor.isSupervisor() && c.getStatus() == ConversationStatus.CLOSED;
    }

    /** Danh sách thao tác được phép, dùng để frontend ẩn/hiện nút. Backend vẫn kiểm tra lại khi thực hiện. */
    public List<String> allowedActions(ChatActor actor, ChatConversation c) {
        List<String> actions = new ArrayList<>();
        if (canSend(actor, c)) actions.add(ACTION_REPLY);
        if (actor.isCustomerContext()) {
            return actions;
        }
        if (canClaim(actor, c)) actions.add(ACTION_CLAIM);
        if (canAssign(actor, c)) actions.add(ACTION_ASSIGN);
        if (canTransfer(actor, c)) actions.add(ACTION_TRANSFER);
        if (canRelease(actor, c)) actions.add(ACTION_RELEASE);
        if (canResolve(actor, c)) actions.add(ACTION_RESOLVE);
        if (canClose(actor, c)) actions.add(ACTION_CLOSE);
        if (canReopen(actor, c)) actions.add(ACTION_REOPEN);
        return actions;
    }

    public boolean isAssignee(ChatActor actor, ChatConversation c) {
        return c.getAssignedStaff() != null && Objects.equals(c.getAssignedStaffId(), actor.userId());
    }
}
