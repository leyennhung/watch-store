package com.watchstore.chat.config;

import com.watchstore.chat.realtime.ChatStompInboundInterceptor;
import com.watchstore.chat.realtime.ChatStompOutboundInterceptor;
import com.watchstore.chat.realtime.ChatWsSessionRegistry;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.task.ThreadPoolTaskExecutorBuilder;
import org.springframework.boot.task.ThreadPoolTaskSchedulerBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketTransportRegistration;

/**
 * Cấu hình WebSocket/STOMP riêng của module chat (native WebSocket, Simple Broker, một instance backend).
 *
 * <ul>
 *     <li>Endpoint: {@code /ws}. Origin được kiểm tra theo {@code app.chat.allowed-origins}.</li>
 *     <li>Prefix: {@code /app} (ứng dụng — MVP không dùng SEND), {@code /topic}, {@code /queue} (broker),
 *         {@code /user} (user destination).</li>
 *     <li>Interceptor inbound: xác thực CONNECT, kiểm soát SUBSCRIBE, chặn SEND.</li>
 *     <li>Interceptor outbound: kiểm tra lại token/session trước khi giao event.</li>
 * </ul>
 * Simple Broker không đảm bảo giao nhận tuyệt đối; dữ liệu chính thức luôn đồng bộ lại qua REST.
 */
@Configuration
@ConditionalOnChatEnabled
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final ChatProperties properties;
    private final ChatStompInboundInterceptor inboundInterceptor;
    private final ChatStompOutboundInterceptor outboundInterceptor;
    private final ChatWsSessionRegistry sessionRegistry;
    private final ChatBackgroundScheduler backgroundScheduler;

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns(properties.getAllowedOrigins().toArray(String[]::new));
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        long heartbeat = properties.getWebsocket().getHeartbeatMillis();
        registry.enableSimpleBroker("/topic", "/queue")
                .setHeartbeatValue(new long[]{heartbeat, heartbeat})
                .setTaskScheduler(backgroundScheduler.taskScheduler());
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
        // Giữ đúng thứ tự event gửi tới cùng một phiên (tin nhắn hiển thị đúng thứ tự).
        registry.setPreservePublishOrder(true);
    }

    @Override
    public void configureWebSocketTransport(WebSocketTransportRegistration registration) {
        registration
                .setMessageSizeLimit(properties.getWebsocket().getMessageSizeLimitBytes())
                .setSendBufferSizeLimit(512 * 1024)
                .setSendTimeLimit(15_000)
                .setTimeToFirstMessage(10_000)
                .addDecoratorFactory(sessionRegistry::decorate);
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(inboundInterceptor);
    }

    @Override
    public void configureClientOutboundChannel(ChannelRegistration registration) {
        registration.interceptors(outboundInterceptor);
    }

    /*
     * GIỮ NGUYÊN HÀNH VI CỦA CÁC MODULE KHÁC
     *
     * @EnableWebSocketMessageBroker đăng ký thêm các bean Executor/TaskScheduler của broker. Khi đó
     * Spring Boot bỏ qua executor mặc định (applicationTaskExecutor, điều kiện @ConditionalOnMissingBean(Executor))
     * và scheduler mặc định (taskScheduler). Hậu quả: @Async hiện có (EmailService, SecurityAuditService)
     * sẽ chuyển sang SimpleAsyncTaskExecutor, và @Scheduled (khi được bật) chạy trên scheduler của broker.
     *
     * Hai bean dưới đây tái tạo ĐÚNG cấu hình mặc định của Spring Boot (dùng chính builder của Boot,
     * cùng tên bean, cùng thuộc tính spring.task.*), nên các module khác hoạt động như trước khi có chat.
     */

    @Lazy
    @Bean(name = {"applicationTaskExecutor", "taskExecutor"})
    @ConditionalOnMissingBean(name = {"applicationTaskExecutor", "taskExecutor"})
    public ThreadPoolTaskExecutor applicationTaskExecutor(ObjectProvider<ThreadPoolTaskExecutorBuilder> builder) {
        return builder.getIfAvailable(ThreadPoolTaskExecutorBuilder::new).build();
    }

    @Bean(name = "taskScheduler")
    @ConditionalOnMissingBean(name = "taskScheduler")
    public ThreadPoolTaskScheduler taskScheduler(ObjectProvider<ThreadPoolTaskSchedulerBuilder> builder) {
        return builder.getIfAvailable(ThreadPoolTaskSchedulerBuilder::new).build();
    }
}
