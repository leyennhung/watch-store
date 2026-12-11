package com.watchstore.chat.service;

import com.watchstore.chat.config.ChatBackgroundScheduler;
import com.watchstore.chat.config.ChatProperties;
import com.watchstore.chat.config.ConditionalOnChatEnabled;
import com.watchstore.chat.enums.ConversationStatus;
import com.watchstore.chat.repository.ChatConversationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Tự đóng hội thoại RESOLVED quá {@code app.chat.auto-close-after} (mặc định 72 giờ) mà khách không nhắn lại.
 * Mỗi hội thoại được đóng trong transaction riêng và kiểm tra lại điều kiện sau khi khóa,
 * nên an toàn khi khách nhắn lại đúng lúc job đang chạy.
 */
@Slf4j
@Component
@ConditionalOnChatEnabled
@RequiredArgsConstructor
public class ChatAutoCloseJob {

    private static final Duration INTERVAL = Duration.ofMinutes(15);
    private static final int BATCH_SIZE = 100;

    private final ChatConversationRepository conversationRepository;
    private final ChatConversationService conversationService;
    private final ChatProperties properties;
    private final ChatBackgroundScheduler scheduler;

    @EventListener(ApplicationReadyEvent.class)
    public void register() {
        scheduler.scheduleWithFixedDelay("auto-close", this::run, INTERVAL);
    }

    void run() {
        LocalDateTime cutoff = LocalDateTime.now().minus(properties.getAutoCloseAfter());
        List<Long> ids = conversationRepository.findResolvedBefore(ConversationStatus.RESOLVED, cutoff, PageRequest.of(0, BATCH_SIZE));
        int closed = 0;
        for (Long id : ids) {
            try {
                if (conversationService.autoClose(id, cutoff)) {
                    closed++;
                }
            } catch (RuntimeException e) {
                log.warn("Không tự đóng được hội thoại {}: {}", id, e.getClass().getSimpleName());
            }
        }
        if (closed > 0) {
            log.info("Đã tự đóng {} hội thoại hỗ trợ quá hạn", closed);
        }
    }
}
