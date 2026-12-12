package com.watchstore.chat.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

import java.lang.annotation.*;

/**
 * Feature flag của module chat: {@code app.chat.enabled} (mặc định true).
 * Khi đặt false, các controller, cấu hình WebSocket và job của chat không được nạp,
 * các module khác không bị ảnh hưởng.
 */
@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
@ConditionalOnProperty(prefix = "app.chat", name = "enabled", havingValue = "true", matchIfMissing = true)
public @interface ConditionalOnChatEnabled {
}
