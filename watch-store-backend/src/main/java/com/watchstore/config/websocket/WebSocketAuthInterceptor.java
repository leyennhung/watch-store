package com.watchstore.config.websocket;

import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.chat.service.ChatAuthorizationService;
import com.watchstore.role.entity.Role;
import com.watchstore.security.jwt.JwtService;
import com.watchstore.security.service.AuthCacheService;
import com.watchstore.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private final JwtService jwtService;
    private final AuthCacheService authCacheService;
    private final ChatAuthorizationService chatAuthorizationService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) return message;

        // 1. XỬ LÝ KHI KẾT NỐI (CONNECT) -> XÁC THỰC JWT
        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            String authHeader = accessor.getFirstNativeHeader("Authorization");
            if (!StringUtils.hasText(authHeader)) {
                // Thử tìm trong param nếu có
                authHeader = accessor.getFirstNativeHeader("token");
            }

            if (!StringUtils.hasText(authHeader) || !authHeader.startsWith("Bearer ")) {
                log.warn("STOMP CONNECT bị từ chối: Thiếu header Authorization");
                throw new MessageDeliveryException("Thiếu hoặc sai định dạng token xác thực");
            }

            String token = authHeader.substring(7);

            try {
                // Kiểm tra token type phải là ACCESS
                String tokenType = jwtService.extractTokenType(token);
                if (!"ACCESS".equals(tokenType)) {
                    throw new MessageDeliveryException("Chỉ chấp nhận ACCESS token cho WebSocket");
                }

                String email = jwtService.extractUsername(token);
                String sessionIdStr = jwtService.extractSessionId(token);

                if (email == null) {
                    throw new MessageDeliveryException("Token không chứa email hợp lệ");
                }

                // Kiểm tra Session trên Redis
                if (sessionIdStr != null) {
                    UUID sessionId = UUID.fromString(sessionIdStr);
                    SessionStatus sessionStatus = authCacheService.getSessionStatus(sessionId);
                    if (sessionStatus != SessionStatus.ACTIVE) {
                        throw new MessageDeliveryException("Phiên làm việc đã bị thu hồi/hết hạn");
                    }
                }

                // Lấy User từ Cache Redis
                User user = authCacheService.getUser(email);
                if (user == null || !jwtService.isTokenValid(token, user)) {
                    throw new MessageDeliveryException("Token không hợp lệ hoặc auth_version đã thay đổi");
                }

                // Thiết lập Authorities
                Set<SimpleGrantedAuthority> authorities = new HashSet<>();
                List<String> roles = jwtService.extractClaim(token, claims -> claims.get("roles", List.class));
                if (roles != null) {
                    roles.forEach(r -> authorities.add(new SimpleGrantedAuthority("ROLE_" + r)));
                }
                List<String> permissions = jwtService.extractClaim(token, claims -> claims.get("permissions", List.class));
                if (permissions != null) {
                    permissions.forEach(p -> authorities.add(new SimpleGrantedAuthority(p)));
                }

                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        user,
                        null,
                        authorities
                );

                accessor.setUser(authentication);
                log.info("WebSocket STOMP authenticated user: {} ({})", user.getEmail(), user.getId());

            } catch (Exception e) {
                log.error("Lỗi xác thực STOMP CONNECT: {}", e.getMessage());
                throw new MessageDeliveryException("Xác thực WebSocket thất bại: " + e.getMessage());
            }
        }

        // 2. XỬ LÝ KHI ĐĂNG KÝ KÊNH (SUBSCRIBE) -> KIỂM SOÁT PHÂN QUYỀN
        if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
            String destination = accessor.getDestination();
            UsernamePasswordAuthenticationToken auth = (UsernamePasswordAuthenticationToken) accessor.getUser();

            if (auth == null || !(auth.getPrincipal() instanceof User user)) {
                throw new MessageDeliveryException("Yêu cầu đăng nhập trước khi subscribe kênh");
            }

            if (destination != null) {
                // Kiểm tra quyền vào kênh hội thoại: /topic/chat/conversations/{id}
                if (destination.startsWith("/topic/chat/conversations/")) {
                    String idStr = destination.substring("/topic/chat/conversations/".length());
                    try {
                        Long conversationId = Long.parseLong(idStr);
                        boolean canSubscribe =
                                chatAuthorizationService.canSubscribeConversation(conversationId, user);
                        if (!canSubscribe) {
                            log.warn("User {} bị từ chối subscribe kênh {}", user.getEmail(), destination);
                            throw new MessageDeliveryException("Bạn không có quyền tham gia hội thoại này");
                        }
                    } catch (NumberFormatException e) {
                        throw new MessageDeliveryException("Đường dẫn hội thoại không hợp lệ");
                    }
                }

                // Kiểm tra quyền vào kênh chờ tiếp nhận: /topic/chat/waiting
                if (destination.equals("/topic/chat/waiting")) {
                    boolean isStaffOrAdmin = user.getRoles().stream()
                            .map(Role::getName)
                            .anyMatch(r -> r.equalsIgnoreCase("STAFF") || r.equalsIgnoreCase("ADMIN") ||
                                    r.equalsIgnoreCase("ROLE_STAFF") || r.equalsIgnoreCase("ROLE_ADMIN"));

                    if (!isStaffOrAdmin) {
                        log.warn("Khách hàng {} cố gắng subscribe kênh nội bộ /topic/chat/waiting", user.getEmail());
                        throw new MessageDeliveryException("Kênh này chỉ dành riêng cho Nhân viên và Quản trị viên");
                    }
                }
            }
        }

        return message;
    }
}
