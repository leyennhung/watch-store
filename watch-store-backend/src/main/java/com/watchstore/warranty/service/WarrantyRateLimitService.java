package com.watchstore.warranty.service;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WarrantyRateLimitService {
    private final StringRedisTemplate redis;
    private static final DefaultRedisScript<Long> SCRIPT = new DefaultRedisScript<>(
            "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n", Long.class);

    // Giới hạn theo IP kết nối; không tin header X-Forwarded-For từ client.
    public void check(String ip) {
        Long count;
        try { count = redis.execute(SCRIPT, List.of("warranty:lookup:" + ip)); }
        catch (RuntimeException e) { throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Warranty lookup temporarily unavailable"); }
        if (count == null) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        if (count > 20) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many warranty lookups");
    }
}
