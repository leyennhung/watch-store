package com.watchstore.chat.controller;

import com.watchstore.chat.config.ConditionalOnChatEnabled;
import com.watchstore.chat.dto.*;
import com.watchstore.chat.service.ChatActor;
import com.watchstore.chat.service.ChatAttachmentService;
import com.watchstore.chat.service.ChatConversationService;
import com.watchstore.chat.service.ChatMessageService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

/**
 * API chat dành cho KHÁCH HÀNG (ROLE_CUSTOMER).
 * Khách chỉ truy cập được hội thoại của chính mình; hội thoại của người khác trả 404.
 * Xác thực dùng nguyên cơ chế JWT hiện tại (JwtAuthenticationFilter), không có cơ chế riêng.
 */
@RestController
@ConditionalOnChatEnabled
@RequestMapping("/api/v1/chat")
@PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
@RequiredArgsConstructor
public class CustomerChatController {

    private final ChatConversationService conversationService;
    private final ChatMessageService messageService;
    private final ChatAttachmentService attachmentService;

    /** Hội thoại chưa đóng hiện tại (không có thì {@code data} rỗng). Dùng khi mở widget hoặc tải lại trang. */
    @GetMapping("/conversations/current")
    public ConversationResponse getCurrent(Authentication authentication) {
        return conversationService.getCurrentConversation(ChatActor.customer(authentication));
    }

    /**
     * Bắt đầu hội thoại mới (tùy chọn kèm tin nhắn đầu tiên).
     * 201 khi tạo mới; 200 khi là request gửi lại với cùng clientMessageId;
     * 409 CHAT_OPEN_CONVERSATION_EXISTS (data.conversationId) nếu đã có hội thoại chưa đóng.
     */
    @PostMapping("/conversations")
    public ResponseEntity<CreateConversationResponse> create(
            Authentication authentication,
            @Valid @RequestBody CreateConversationRequest request
    ) {
        ChatConversationService.CreateResult result =
                conversationService.createConversation(ChatActor.customer(authentication), request);
        return ResponseEntity.status(result.created() ? HttpStatus.CREATED : HttpStatus.OK).body(result.body());
    }

    /** Các hội thoại trước đây của khách (mới nhất trước). */
    @GetMapping("/conversations")
    public CursorPageResponse<ConversationResponse> list(
            Authentication authentication,
            @RequestParam(required = false) String cursor,
            @RequestParam(required = false) Integer size
    ) {
        return conversationService.listCustomerConversations(ChatActor.customer(authentication), cursor, size);
    }

    @GetMapping("/conversations/{conversationId}")
    public ConversationResponse get(Authentication authentication, @PathVariable Long conversationId) {
        return conversationService.getConversation(ChatActor.customer(authentication), conversationId);
    }

    /**
     * Lịch sử tin nhắn (tăng dần theo id).
     * {@code before}: tải tin cũ hơn khi cuộn lên; {@code after}: đồng bộ tin mới sau khi kết nối lại.
     */
    @GetMapping("/conversations/{conversationId}/messages")
    public CursorPageResponse<ChatMessageResponse> messages(
            Authentication authentication,
            @PathVariable Long conversationId,
            @RequestParam(required = false) Long before,
            @RequestParam(required = false) Long after,
            @RequestParam(required = false) Integer limit
    ) {
        return messageService.listMessages(ChatActor.customer(authentication), conversationId, before, after, limit);
    }

    /**
     * Gửi tin nhắn (văn bản và/hoặc tệp đã upload). Idempotent theo clientMessageId:
     * 201 khi tạo mới, 200 khi gửi lại và trả bản đã lưu. Khách nhắn khi RESOLVED sẽ mở lại hội thoại.
     */
    @PostMapping("/conversations/{conversationId}/messages")
    public ResponseEntity<ChatMessageResponse> send(
            Authentication authentication,
            @PathVariable Long conversationId,
            @Valid @RequestBody SendMessageRequest request
    ) {
        ChatMessageService.SendResult result =
                messageService.send(ChatActor.customer(authentication), conversationId, request);
        return ResponseEntity.status(result.created() ? HttpStatus.CREATED : HttpStatus.OK).body(result.message());
    }

    /** Đánh dấu đã đọc tới một tin nhắn; trả về hội thoại với số tin chưa đọc mới. */
    @PostMapping("/conversations/{conversationId}/read")
    public ConversationResponse markRead(
            Authentication authentication,
            @PathVariable Long conversationId,
            @Valid @RequestBody MarkReadRequest request
    ) {
        return conversationService.markRead(ChatActor.customer(authentication), conversationId, request.getLastReadMessageId());
    }

    /** Số tin nhắn chưa đọc (badge trên nút chat). */
    @GetMapping("/unread-count")
    public UnreadCountResponse unreadCount(Authentication authentication) {
        return conversationService.getCustomerUnreadCount(ChatActor.customer(authentication));
    }

    /**
     * Upload một ảnh (JPG/PNG/WEBP, tối đa 5 MB) hoặc video (MP4/WEBM/MOV, tối đa 30 MB, 60 giây).
     * Thân request là nội dung tệp (Content-Type của tệp), tên tệp truyền qua tham số {@code fileName}.
     * Dùng endpoint riêng thay vì multipart để không phải nâng giới hạn multipart toàn cục của ứng dụng.
     * Kết quả: tệp ở trạng thái PENDING; gửi kèm {@code attachmentIds} khi gửi tin nhắn.
     */
    @PostMapping(value = "/conversations/{conversationId}/attachments", consumes = MediaType.ALL_VALUE)
    public ResponseEntity<ChatAttachmentResponse> uploadAttachment(
            Authentication authentication,
            @PathVariable Long conversationId,
            @RequestParam(required = false) String fileName,
            HttpServletRequest request
    ) throws IOException {
        ChatAttachmentResponse response = attachmentService.upload(
                ChatActor.customer(authentication), conversationId, request.getContentType(), fileName,
                request.getContentLengthLong(), request.getInputStream());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /** Hủy tệp đã upload nhưng chưa gửi (chỉ người upload). Tệp bị xóa khỏi Cloudinary. */
    @DeleteMapping("/attachments/{attachmentId}")
    public ResponseEntity<Void> cancelAttachment(Authentication authentication, @PathVariable Long attachmentId) {
        attachmentService.cancel(ChatActor.customer(authentication), attachmentId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Cấp URL xem ảnh/video có thời hạn sau khi kiểm tra quyền xem hội thoại tại thời điểm yêu cầu.
     * Người không còn quyền (ví dụ đã bị chuyển giao) không lấy được URL mới.
     */
    @PostMapping("/conversations/{conversationId}/attachments/access-urls")
    public List<AttachmentAccessResponse> attachmentAccessUrls(
            Authentication authentication,
            @PathVariable Long conversationId,
            @Valid @RequestBody AttachmentAccessRequest request
    ) {
        return attachmentService.createAccessUrls(ChatActor.customer(authentication), conversationId, request.getAttachmentIds());
    }
}
