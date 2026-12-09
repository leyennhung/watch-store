package com.watchstore.security.service;

import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import com.watchstore.auth.repository.UserSessionRepository;
import com.watchstore.security.dto.CachedUser;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthCacheService {

    private final StringRedisTemplate stringRedisTemplate;
    private final RedisTemplate<String, Object> redisTemplate;
    private final UserRepository userRepository;
    private final UserSessionRepository userSessionRepository;

    private static final String SESSION_PREFIX = "auth:session:";
    private static final String AUTH_VERSION_PREFIX = "auth:version:";
    private static final String USER_PREFIX = "auth:user:";

    private static final Duration SESSION_CACHE_TTL = Duration.ofDays(7);
    private static final Duration AUTH_VERSION_CACHE_TTL = Duration.ofDays(7);
    private static final Duration USER_CACHE_TTL = Duration.ofHours(24);

    // ==================== SESSION CACHE ====================

    public SessionStatus getSessionStatus(UUID sessionId) {
        String key = SESSION_PREFIX + sessionId;
        try {
            String cachedStatus = stringRedisTemplate.opsForValue().get(key);
            if (cachedStatus != null) {
                return SessionStatus.valueOf(cachedStatus);
            }
        } catch (Exception e) {
            log.warn("Lỗi đọc Redis session status (fallback DB): {}", e.getMessage());
        }

        // Cache miss: Truy vấn DB và cập nhật lại Redis
        UserSession session = userSessionRepository.findById(sessionId).orElse(null);
        if (session != null) {
            cacheSessionStatus(sessionId, session.getStatus());
            return session.getStatus();
        }
        return null;
    }

    public void cacheSessionStatus(UUID sessionId, SessionStatus status) {
        try {
            String key = SESSION_PREFIX + sessionId;
            stringRedisTemplate.opsForValue().set(key, status.name(), SESSION_CACHE_TTL);
        } catch (Exception e) {
            log.warn("Lỗi ghi Redis session status: {}", e.getMessage());
        }
    }

    public void revokeSession(UUID sessionId) {
        cacheSessionStatus(sessionId, SessionStatus.REVOKED);
    }

    // ==================== AUTH VERSION CACHE ====================

    public Long getAuthVersion(String email) {
        String key = AUTH_VERSION_PREFIX + email.toLowerCase();
        try {
            String cachedVersion = stringRedisTemplate.opsForValue().get(key);
            if (cachedVersion != null) {
                return Long.parseLong(cachedVersion);
            }
        } catch (Exception e) {
            log.warn("Lỗi đọc Redis auth_version (fallback DB): {}", e.getMessage());
        }

        // Cache miss: Truy vấn DB và cập nhật lại Redis
        User user = userRepository.findByEmail(email).orElse(null);
        if (user != null) {
            cacheAuthVersion(email, user.getAuthVersion());
            return user.getAuthVersion();
        }
        return null;
    }

    public void cacheAuthVersion(String email, Long version) {
        try {
            String key = AUTH_VERSION_PREFIX + email.toLowerCase();
            stringRedisTemplate.opsForValue().set(key, String.valueOf(version), AUTH_VERSION_CACHE_TTL);
        } catch (Exception e) {
            log.warn("Lỗi ghi Redis auth_version: {}", e.getMessage());
        }
    }

    // ==================== USER CACHE ====================

    public User getUser(String email) {
        String key = USER_PREFIX + email.toLowerCase();
        try {
            Object cachedObj = redisTemplate.opsForValue().get(key);
            if (cachedObj instanceof CachedUser cachedUser) {
                return cachedUser.toUser();
            }
        } catch (Exception e) {
            log.warn("Lỗi đọc Redis user cache (fallback DB): {}", e.getMessage());
        }

        // Cache miss: Truy vấn DB và lưu cache
        User user = userRepository.findByEmailWithRolesAndPermissions(email)
                .orElseGet(() -> userRepository.findByEmail(email).orElse(null));

        if (user != null) {
            cacheUser(user);
        }
        return user;
    }

    public void cacheUser(User user) {
        if (user == null || user.getEmail() == null) return;
        try {
            String key = USER_PREFIX + user.getEmail().toLowerCase();
            CachedUser cachedUser = CachedUser.fromUser(user);
            redisTemplate.opsForValue().set(key, cachedUser, USER_CACHE_TTL);
            cacheAuthVersion(user.getEmail(), user.getAuthVersion());
        } catch (Exception e) {
            log.warn("Lỗi ghi Redis user: {}", e.getMessage());
        }
    }

    public void evictUser(String email) {
        if (email == null) return;
        try {
            redisTemplate.delete(USER_PREFIX + email.toLowerCase());
            stringRedisTemplate.delete(AUTH_VERSION_PREFIX + email.toLowerCase());
        } catch (Exception e) {
            log.warn("Lỗi xóa Redis user cache: {}", e.getMessage());
        }
    }
}

