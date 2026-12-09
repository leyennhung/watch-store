package com.watchstore.security.jwt;

import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.role.entity.Permission;
import com.watchstore.role.entity.Role;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import io.jsonwebtoken.Claims;

import java.security.Key;
import java.util.*;
import java.util.stream.Collectors;
@Slf4j
@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKey;

    @Value("${jwt.access-expiration}")
    private long accessExpiration;

    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;

    // Validate Secret ngay khi Spring Bean được khởi tạo (Fail-fast)
    @PostConstruct
    public void validateSecretKey() {
        if (secretKey == null || secretKey.trim().isEmpty()) {
            throw new IllegalStateException("FATAL: Biến môi trường JWT_SECRET chưa được cấu hình!");
        }
        try {
            byte[] keyBytes = Decoders.BASE64.decode(secretKey);

            if (keyBytes.length < 32) {
            throw new IllegalStateException("FATAL: JWT_SECRET phải có độ dài tối thiểu 256 bits (32 bytes)!");
        }
    } catch (IllegalArgumentException e) {
        throw new IllegalStateException("JWT_SECRET không đúng định dạng Base64", e);
        }
    }

    public String generateAccessToken(User user, java.util.UUID sessionId) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("type", "ACCESS");
        claims.put("auth_version", user.getAuthVersion());
        claims.put("session_id", sessionId.toString());

        // Lấy danh sách Roles
        Set<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toSet());
        claims.put("roles", roles);

        // Lấy danh sách Permissions từ tất cả các Roles của User
        Set<String> permissions = user.getPermissions().stream()
                .map(Permission::getName)
                .collect(Collectors.toSet());
        claims.put("permissions", permissions);

        return buildToken(claims, user.getEmail(), accessExpiration);
    }

    public String generateRefreshToken(User user, String tokenFamilyId) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("type", "REFRESH");
        claims.put("family_id", tokenFamilyId);

        return buildToken(claims, user.getEmail(), refreshExpiration);
    }

    private String buildToken(Map<String, Object> claims, String subject, long expiration) {
        return Jwts.builder()
                .setClaims(claims)
                .setId(UUID.randomUUID().toString())
                .setSubject(subject)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSignInKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    private Key getSignInKey() {
        byte[] keyBytes = io.jsonwebtoken.io.Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    // Trích xuất Type của Token ("ACCESS" hay "REFRESH")
    public String extractTokenType(String token) {
        return extractClaim(token, claims -> claims.get("type", String.class));
    }

    public String extractSessionId(String token) {
        return extractClaim(token, claims -> claims.get("session_id", String.class));
    }

    // Trích xuất Email (Subject)
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    // Kiểm tra Token hợp lệ và chưa hết hạn
    public boolean isTokenValid(String token, User user) {
        try {
            Claims claims = extractAllClaims(token);
            String type = claims.get("type", String.class);
            String username = claims.getSubject();
            Long tokenAuthVersion = claims.get("auth_version", Long.class);

//        final String username = extractUsername(token);
//        final Long tokenAuthVersion = extractClaim(token, claims -> claims.get("auth_version", Long.class));

            // Token hợp lệ khi: Đúng email + Chưa hết hạn + auth_version khớp với DB
//            return (username.equals(user.getEmail()))
//                    && !isTokenExpired(token)
//                    && (tokenAuthVersion != null && tokenAuthVersion.equals(user.getAuthVersion()));
            return "ACCESS".equals(type)
                    && user.getEmail().equals(username)
                    && user.getStatus() == UserStatus.ACTIVE
                    && tokenAuthVersion != null
                    && tokenAuthVersion.equals(user.getAuthVersion())
                    && claims.getExpiration().after(new Date());
        } catch (Exception e) {
            return false;
        }
    }

    private boolean isTokenExpired(String token) {
        return extractClaim(token, Claims::getExpiration).before(new Date());
    }

    public <T> T extractClaim(String token, java.util.function.Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }
    private Claims extractAllClaims(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(getSignInKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (Exception e) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }
    }
}