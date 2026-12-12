package com.watchstore.chat.service;

import com.watchstore.chat.exception.ChatErrorCode;
import com.watchstore.chat.exception.ChatException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

/**
 * Giới hạn tần suất theo người dùng bằng Redis (cửa sổ cố định, cùng cách làm với WarrantyRateLimitService).
 * Khóa Redis có tiền tố {@code chat:rl:} và có TTL, không đụng tới khóa của module xác thực.
 *
 * Khi Redis gặp sự cố, chat vẫn hoạt động (fail-open) để không chặn khách hàng liên hệ hỗ trợ;
 * sự cố được ghi log cảnh báo (không ghi nội dung tin nhắn).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ChatRateLimitService {

    private static final DefaultRedisScript<Long> SCRIPT = new DefaultRedisScript<>(
            "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],tonumber(ARGV[1])) end; return n",
            Long.class
    );

    private final StringRedisTemplate redis;

    /**
     * @param bucket        nhóm giới hạn (ví dụ "msg", "conv", "upload")
     * @param limit         số lần tối đa trong cửa sổ
     * @param windowSeconds độ dài cửa sổ (giây)
     * @throws ChatException CHAT_RATE_LIMITED nếu vượt giới hạn
     */
    public void check(String bucket, UUID userId, int limit, int windowSeconds) {
        Long count;
        try {
            count = redis.execute(SCRIPT, List.of("chat:rl:" + bucket + ":" + userId), String.valueOf(windowSeconds));
        } catch (RuntimeException e) {
            log.warn("Không kiểm tra được rate limit chat (bucket={}): {}", bucket, e.getClass().getSimpleName());
            return;
        }
        if (count != null && count > limit) {
            throw new ChatException(ChatErrorCode.CHAT_RATE_LIMITED);
        }
    }
}
