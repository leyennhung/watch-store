package com.watchstore.chat.dto;

import com.watchstore.chat.enums.ConversationTopic;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

/**
 * Khách hàng bắt đầu hội thoại. Tin nhắn đầu tiên là tùy chọn: khi khách muốn gửi ảnh/video ngay,
 * frontend tạo hội thoại trước rồi upload tệp và gửi tin nhắn kèm tệp.
 */
@Getter
@Setter
@NoArgsConstructor
public class CreateConversationRequest {

    @NotNull(message = "Vui lòng chọn chủ đề")
    private ConversationTopic topic;

    private UUID orderId;

    private Long productId;

    /** Bắt buộc khi có {@code content}; là khóa idempotency của tin nhắn đầu tiên. */
    @Pattern(regexp = "^[0-9a-fA-F-]{36}$", message = "clientMessageId không hợp lệ")
    private String clientMessageId;

    private String content;
}
