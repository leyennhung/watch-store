package com.watchstore.chat.service;

import com.watchstore.chat.config.ChatBackgroundScheduler;
import com.watchstore.chat.config.ConditionalOnChatEnabled;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * Dọn tệp đính kèm đã upload nhưng không được gửi trong thời hạn (mặc định 24 giờ),
 * để không có tệp mồ côi tồn tại vô thời hạn trên Cloudinary. Không động tới tệp đã gắn vào tin nhắn.
 */
@Slf4j
@Component
@ConditionalOnChatEnabled
@RequiredArgsConstructor
public class ChatAttachmentCleanupJob {

    private static final Duration INTERVAL = Duration.ofMinutes(30);
    private static final int BATCH_SIZE = 50;

    private final ChatAttachmentService attachmentService;
    private final ChatBackgroundScheduler scheduler;

    @EventListener(ApplicationReadyEvent.class)
    public void register() {
        scheduler.scheduleWithFixedDelay("attachment-cleanup", this::run, INTERVAL);
    }

    void run() {
        int deleted = attachmentService.cleanupExpired(BATCH_SIZE);
        if (deleted > 0) {
            log.info("Đã dọn {} tệp đính kèm chat chưa được gửi", deleted);
        }
    }
}
