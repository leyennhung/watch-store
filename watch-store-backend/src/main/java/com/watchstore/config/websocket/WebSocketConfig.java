package com.watchstore.config.websocket;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
@Order(Ordered.HIGHEST_PRECEDENCE + 99)
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final WebSocketAuthInterceptor authInterceptor;

    @Value("${app.cors.allowed-origins:http://localhost:3000}")
    private String allowedOrigins;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        String[] origins = allowedOrigins.split(",");

        // Hỗ trợ cả /api/v1/ws và /ws để tương thích tối đa với Client
        registry.addEndpoint("/api/v1/ws", "/ws")
                .setAllowedOriginPatterns(origins)
                .withSockJS();

        // Endpoint WebSocket thuần (không dùng SockJS fallback)
        registry.addEndpoint("/api/v1/ws-raw", "/ws-raw")
                .setAllowedOriginPatterns(origins);
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Destination prefixes mà client có thể subscribe để nhận tin
        registry.enableSimpleBroker("/topic", "/queue");

        // Destination prefix mà client dùng để gửi tin lên server (VD: /app/chat.send)
        registry.setApplicationDestinationPrefixes("/app");

        // Prefix cho các thông báo gửi đích danh cá nhân (VD: /user/queue/chat)
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        // Gắn interceptor để xác thực JWT và kiểm tra phân quyền Subscribe
        registration.interceptors(authInterceptor);
    }
}
