package com.watchstore.chat.exception;

import lombok.Getter;

import java.util.Map;

/** Lỗi nghiệp vụ của module chat. {@code details} được trả kèm trong {@code data} (ví dụ conversationId). */
@Getter
public class ChatException extends RuntimeException {

    private final ChatErrorCode errorCode;
    private final Map<String, Object> details;

    public ChatException(ChatErrorCode errorCode) {
        this(errorCode, null, Map.of());
    }

    public ChatException(ChatErrorCode errorCode, String message) {
        this(errorCode, message, Map.of());
    }

    public ChatException(ChatErrorCode errorCode, String message, Map<String, Object> details) {
        super(message != null ? message : errorCode.getDefaultMessage());
        this.errorCode = errorCode;
        this.details = details == null ? Map.of() : details;
    }
}
