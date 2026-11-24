package com.watchstore.chat.controller;

import com.watchstore.chat.dto.ChatMessageRequest;
import com.watchstore.chat.dto.ChatMessageResponse;
import com.watchstore.chat.service.ChatService;
import com.watchstore.user.entity.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;

@Slf4j
@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Client gửi tin nhắn tới: /app/chat.send
     */
    @MessageMapping("/chat.send")
    public void handleSendMessage(
            @Valid @Payload ChatMessageRequest request,
            Principal principal
    ) {
        if (!(principal instanceof Authentication authentication)) {
            log.warn("Tin nhắn bị từ chối: Principal không phải Authentication");
            return;
        }

        Object principalObj = authentication.getPrincipal();
        if (!(principalObj instanceof User sender)) {
            log.warn("Tin nhắn bị từ chối: User chưa được xác thực");
            return;
        }

        chatService.saveAndBroadcastMessage(request, sender);
    }

    /**
     * Bắt lỗi khi gửi tin nhắn WebSocket và phản hồi riêng cho người gửi
     */
    @MessageExceptionHandler
    @SendToUser("/queue/chat.errors")
    public Map<String, Object> handleException(Exception exception) {
        log.error("Lỗi xử lý tin nhắn STOMP: {}", exception.getMessage());
        return Map.of(
                "status", "ERROR",
                "message", exception.getMessage() != null ? exception.getMessage() : "Gửi tin nhắn thất bại"
        );
    }
}
