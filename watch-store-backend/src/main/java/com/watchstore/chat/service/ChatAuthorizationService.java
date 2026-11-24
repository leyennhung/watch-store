package com.watchstore.chat.service;

import com.watchstore.chat.entity.Conversation;
import com.watchstore.chat.entity.ConversationStatus;
import com.watchstore.chat.repository.ConversationRepository;
import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.role.entity.Role;
import com.watchstore.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ChatAuthorizationService {

    private final ConversationRepository conversationRepository;

    @Transactional(readOnly = true)
    public boolean canSubscribeConversation(Long conversationId, User user) {
        if (conversationId == null || user == null) {
            return false;
        }

        return conversationRepository.findById(conversationId)
                .map(conversation -> canReadConversation(conversation, user))
                .orElse(false);
    }

    public void validateAccessConversation(
            Conversation conversation,
            User user
    ) {
        if (!canReadConversation(conversation, user)) {
            throw new AppException(
                    ErrorCode.FORBIDDEN,
                    "Bạn không có quyền truy cập hội thoại này."
            );
        }
    }

    public void validateSendMessage(
            Conversation conversation,
            User user
    ) {
        if (conversation == null || user == null) {
            throw new AppException(
                    ErrorCode.FORBIDDEN,
                    "Bạn không có quyền gửi tin nhắn."
            );
        }

        if (conversation.getStatus() == ConversationStatus.CLOSED) {
            throw new AppException(
                    ErrorCode.FORBIDDEN,
                    "Hội thoại đã kết thúc."
            );
        }

        boolean isAdmin = hasRole(user, "ADMIN");

        boolean isCustomer = conversation.getCustomer() != null
                && conversation.getCustomer().getId().equals(user.getId());

        boolean isAssignedStaff =
                hasRole(user, "STAFF")
                        && conversation.getAssignedStaff() != null
                        && conversation.getAssignedStaff().getId().equals(user.getId());

        if (!isAdmin && !isCustomer && !isAssignedStaff) {
            throw new AppException(
                    ErrorCode.FORBIDDEN,
                    "Bạn không có quyền gửi tin nhắn trong hội thoại này."
            );
        }
    }

    private boolean canReadConversation(
            Conversation conversation,
            User user
    ) {
        if (conversation == null || user == null) {
            return false;
        }

        if (hasRole(user, "ADMIN")) {
            return true;
        }

        if (conversation.getCustomer() != null
                && conversation.getCustomer().getId().equals(user.getId())) {
            return true;
        }

        return hasRole(user, "STAFF")
                && conversation.getAssignedStaff() != null
                && conversation.getAssignedStaff().getId().equals(user.getId());
    }

    private boolean hasRole(User user, String roleName) {
        if (user == null || user.getRoles() == null) {
            return false;
        }

        return user.getRoles().stream()
                .map(Role::getName)
                .anyMatch(role ->
                        role.equalsIgnoreCase(roleName)
                                || role.equalsIgnoreCase("ROLE_" + roleName)
                );
    }
}
