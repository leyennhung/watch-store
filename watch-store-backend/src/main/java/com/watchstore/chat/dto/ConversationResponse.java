package com.watchstore.chat.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.watchstore.chat.enums.ConversationStatus;
import com.watchstore.chat.enums.ConversationTopic;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Thông tin hội thoại theo góc nhìn của người xem.
 * {@code unreadCount} là số tin chưa đọc của phía người xem;
 * {@code otherSideLastReadMessageId} dùng để hiển thị "Đã xem".
 */
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ConversationResponse {
    private Long id;
    private ConversationStatus status;
    private ConversationTopic topic;
    private ChatParticipantResponse customer;
    private ChatParticipantResponse assignee;
    private String lastMessagePreview;
    private LocalDateTime lastMessageAt;
    private Long lastMessageId;
    private int unreadCount;
    private Long myLastReadMessageId;
    private Long otherSideLastReadMessageId;
    private RelatedOrder relatedOrder;
    private RelatedProduct relatedProduct;
    private List<String> allowedActions;
    private LocalDateTime createdAt;
    private LocalDateTime assignedAt;
    private LocalDateTime resolvedAt;
    private LocalDateTime closedAt;

    @Getter
    @Builder
    public static class RelatedOrder {
        private UUID id;
        private String orderCode;
    }

    @Getter
    @Builder
    public static class RelatedProduct {
        private Long id;
        private String name;
        private String slug;
    }
}
