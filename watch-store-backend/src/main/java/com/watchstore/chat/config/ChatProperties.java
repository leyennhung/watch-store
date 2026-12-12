package com.watchstore.chat.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

/**
 * Cấu hình tập trung của module chat (prefix {@code app.chat}).
 * Mọi giới hạn nghiệp vụ (độ dài tin nhắn, rate limit, dung lượng file...) đều lấy từ đây.
 */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "app.chat")
public class ChatProperties {

    private boolean enabled = true;

    /** Origin được phép mở WebSocket (khớp với CORS frontend). */
    private List<String> allowedOrigins = new ArrayList<>(List.of("http://localhost:3000"));

    private int messageMaxLength = 2000;
    private int messagePageSize = 30;
    private int messagePageSizeMax = 50;
    private int conversationPageSizeMax = 30;

    /** Hội thoại RESOLVED không hoạt động quá thời gian này sẽ tự đóng. */
    private Duration autoCloseAfter = Duration.ofHours(72);

    private final RateLimit rateLimit = new RateLimit();
    private final WebSocket websocket = new WebSocket();
    private final Attachment attachment = new Attachment();

    @Getter
    @Setter
    public static class RateLimit {
        private int customerMessagesPer10Seconds = 10;
        private int supportMessagesPer10Seconds = 30;
        private int conversationsPerHour = 5;
        private int uploadsPer10Minutes = 30;
    }

    @Getter
    @Setter
    public static class WebSocket {
        /** Chu kỳ kiểm tra lại các phiên WebSocket không có event (event luôn được kiểm tra trước khi gửi). */
        private Duration revalidateAfter = Duration.ofSeconds(10);
        /** Số kết nối STOMP tối đa của một người dùng (nhiều tab/thiết bị). */
        private int maxSessionsPerUser = 5;
        private int messageSizeLimitBytes = 16 * 1024;
        private long heartbeatMillis = 10_000;
    }

    @Getter
    @Setter
    public static class Attachment {
        private long imageMaxBytes = 5L * 1024 * 1024;
        private long videoMaxBytes = 30L * 1024 * 1024;
        private int videoMaxDurationSeconds = 60;
        private int maxImagesPerMessage = 5;
        private int maxVideosPerMessage = 1;
        /** Số tệp PENDING tối đa của một người trong một hội thoại (chống lạm dụng Cloudinary). */
        private int maxPendingPerConversation = 10;
        /** Tệp đã upload nhưng chưa gửi sẽ hết hạn sau thời gian này và bị dọn dẹp. */
        private Duration pendingTtl = Duration.ofHours(24);
        /** Thời hạn của URL xem ảnh/video. */
        private Duration accessUrlTtl = Duration.ofMinutes(10);
        private String imageFolder = "watch/chat/images";
        private String videoFolder = "watch/chat/videos";
    }
}
