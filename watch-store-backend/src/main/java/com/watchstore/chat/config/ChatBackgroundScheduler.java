package com.watchstore.chat.config;

import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * Bộ lập lịch RIÊNG của module chat (heartbeat STOMP, kiểm tra phiên WebSocket, tự đóng hội thoại,
 * dọn tệp đính kèm).
 *
 * Lý do không dùng {@code @EnableScheduling}/{@code @Scheduled}: trong dự án, scheduling toàn cục chỉ được
 * bật có điều kiện (GhnSchedulingConfig). Bật thêm ở module chat sẽ kích hoạt cả các job của module khác.
 * Scheduler này không được đăng ký dưới dạng bean TaskScheduler nên không ảnh hưởng cấu hình chung.
 */
@Slf4j
@Component
@ConditionalOnChatEnabled
public class ChatBackgroundScheduler {

    private final ThreadPoolTaskScheduler scheduler;

    public ChatBackgroundScheduler() {
        scheduler = new ThreadPoolTaskScheduler();
        scheduler.setPoolSize(2);
        scheduler.setThreadNamePrefix("chat-bg-");
        scheduler.setRemoveOnCancelPolicy(true);
        scheduler.setErrorHandler(t -> log.error("Lỗi tác vụ nền của chat: {}", t.getClass().getSimpleName(), t));
        scheduler.initialize();
    }

    public TaskScheduler taskScheduler() {
        return scheduler;
    }

    /** Lên lịch tác vụ lặp lại; lỗi của một lần chạy không làm dừng các lần sau. */
    public void scheduleWithFixedDelay(String name, Runnable task, Duration delay) {
        scheduler.scheduleWithFixedDelay(() -> {
            try {
                task.run();
            } catch (RuntimeException e) {
                log.error("Tác vụ nền chat '{}' thất bại: {}", name, e.getMessage(), e);
            }
        }, delay);
    }

    @PreDestroy
    public void shutdown() {
        scheduler.shutdown();
    }
}
