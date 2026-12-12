package com.watchstore.chat.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

/**
 * SecurityFilterChain RIÊNG cho handshake WebSocket {@code /ws}. SecurityConfig hiện tại không bị sửa:
 * chain này chỉ khớp đúng {@code /ws}, mọi request khác vẫn đi qua chain hiện có.
 *
 * Vì sao handshake được permitAll: trình duyệt không cho gắn header Authorization vào request nâng cấp
 * WebSocket, trong khi xác thực HTTP hiện tại chỉ đọc header này. Việc xác thực được thực hiện ở frame
 * STOMP CONNECT (ChatStompInboundInterceptor). Một kết nối chưa CONNECT hợp lệ không thể SUBSCRIBE
 * hay nhận bất kỳ dữ liệu nào, và bị đóng sau tối đa 10–15 giây. Origin được kiểm tra khi handshake.
 */
@Configuration
@ConditionalOnChatEnabled
public class WebSocketSecurityConfig {

    @Bean
    @Order(1)
    public SecurityFilterChain chatWebSocketHandshakeChain(HttpSecurity http) throws Exception {
        http.securityMatcher("/ws")
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                .csrf(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .requestCache(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
        return http.build();
    }
}
