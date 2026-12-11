package com.watchstore.chat.controller;

import com.watchstore.chat.config.ConditionalOnChatEnabled;
import com.watchstore.chat.dto.*;
import com.watchstore.chat.enums.ConversationStatus;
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
 * API quản lý chat dành cho STAFF/ADMIN.
 *
 * Cấp request: cần ROLE_ADMIN hoặc permission CUSTOMER_SUPPORT / CUSTOMER_SUPPORT_MANAGE.
 * Cấp hội thoại: ChatAccessPolicy — STAFF chỉ thấy hội thoại WAITING và hội thoại mình phụ trách;
 * CUSTOMER_SUPPORT_MANAGE/ADMIN thấy tất cả và được phân công, đóng, mở lại.
 */
@RestController
@ConditionalOnChatEnabled
@RequestMapping("/api/v1/mgmt/chat")
@PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'CUSTOMER_SUPPORT', 'CUSTOMER_SUPPORT_MANAGE')")
@RequiredArgsConstructor
public class MgmtChatController {

    private final ChatConversationService conversationService;
    private final ChatMessageService messageService;
    private final ChatAttachmentService attachmentService;

    /**
     * Danh sách hội thoại, sắp theo hoạt động gần nhất, phân trang cursor.
     *
     * @param status     lọc theo trạng thái (tùy chọn)
     * @param assignee   "me" | "unassigned" | UUID nhân viên (UUID chỉ dành cho supervisor)
     * @param unreadOnly chỉ hội thoại có tin khách chưa đọc
     * @param q          tìm theo tên/email khách hoặc mã đơn hàng liên quan
     */
    @GetMapping("/conversations")
    public CursorPageResponse<ConversationResponse> list(
            Authentication authentication,
            @RequestParam(required = false) ConversationStatus status,
            @RequestParam(required = false) String assignee,
            @RequestParam(defaultValue = "false") boolean unreadOnly,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String cursor,
            @RequestParam(required = false) Integer size
    ) {
        return conversationService.listSupportConversations(
                ChatActor.support(authentication), status, assignee, unreadOnly, q, cursor, size);
    }

    /** Chi tiết hội thoại kèm {@code allowedActions} để hiển thị nút thao tác. */
    @GetMapping("/conversations/{conversationId}")
    public ConversationResponse get(Authentication authentication, @PathVariable Long conversationId) {
        return conversationService.getConversation(ChatActor.support(authentication), conversationId);
    }

    @GetMapping("/conversations/{conversationId}/messages")
    public CursorPageResponse<ChatMessageResponse> messages(
            Authentication authentication,
            @PathVariable Long conversationId,
            @RequestParam(required = false) Long before,
            @RequestParam(required = false) Long after,
            @RequestParam(required = false) Integer limit
    ) {
        return messageService.listMessages(ChatActor.support(authentication), conversationId, before, after, limit);
    }

    /**
     * Trả lời khách hàng. Người phụ trách (hoặc supervisor) gửi khi IN_PROGRESS;
     * supervisor trả lời hội thoại WAITING sẽ tự tiếp nhận. Idempotent theo clientMessageId.
     */
    @PostMapping("/conversations/{conversationId}/messages")
    public ResponseEntity<ChatMessageResponse> send(
            Authentication authentication,
            @PathVariable Long conversationId,
            @Valid @RequestBody SendMessageRequest request
    ) {
        ChatMessageService.SendResult result =
                messageService.send(ChatActor.support(authentication), conversationId, request);
        return ResponseEntity.status(result.created() ? HttpStatus.CREATED : HttpStatus.OK).body(result.message());
    }

    @PostMapping("/conversations/{conversationId}/read")
    public ConversationResponse markRead(
            Authentication authentication,
            @PathVariable Long conversationId,
            @Valid @RequestBody MarkReadRequest request
    ) {
        return conversationService.markRead(ChatActor.support(authentication), conversationId, request.getLastReadMessageId());
    }

    /** Tiếp nhận hội thoại đang chờ. 409 CHAT_ALREADY_ASSIGNED nếu nhân viên khác đã nhận trước. */
    @PostMapping("/conversations/{conversationId}/claim")
    public ConversationResponse claim(Authentication authentication, @PathVariable Long conversationId) {
        return conversationService.claim(ChatActor.support(authentication), conversationId);
    }

    /** Phân công/phân công lại (chỉ CUSTOMER_SUPPORT_MANAGE hoặc ADMIN). */
    @PostMapping("/conversations/{conversationId}/assign")
    public ConversationResponse assign(
            Authentication authentication,
            @PathVariable Long conversationId,
            @RequestBody AssignConversationRequest request
    ) {
        return conversationService.assign(ChatActor.support(authentication), conversationId,
                request.getStaffId(), request.getReason());
    }

    /** Chuyển giao hội thoại mình phụ trách (hoặc bất kỳ, nếu là supervisor) cho nhân viên đủ điều kiện. Lý do bắt buộc. */
    @PostMapping("/conversations/{conversationId}/transfer")
    public ConversationResponse transfer(
            Authentication authentication,
            @PathVariable Long conversationId,
            @RequestBody AssignConversationRequest request
    ) {
        return conversationService.transfer(ChatActor.support(authentication), conversationId,
                request.getStaffId(), request.getReason());
    }

    /** Trả hội thoại về hàng chờ. */
    @PostMapping("/conversations/{conversationId}/release")
    public ConversationResponse release(Authentication authentication, @PathVariable Long conversationId) {
        return conversationService.release(ChatActor.support(authentication), conversationId);
    }

    /** Đánh dấu đã giải quyết (tự đóng sau 72 giờ nếu khách không nhắn lại). */
    @PostMapping("/conversations/{conversationId}/resolve")
    public ConversationResponse resolve(Authentication authentication, @PathVariable Long conversationId) {
        return conversationService.resolve(ChatActor.support(authentication), conversationId);
    }

    /** Đóng hội thoại (chỉ CUSTOMER_SUPPORT_MANAGE hoặc ADMIN). */
    @PostMapping("/conversations/{conversationId}/close")
    public ConversationResponse close(
            Authentication authentication,
            @PathVariable Long conversationId,
            @Valid @RequestBody(required = false) CloseConversationRequest request
    ) {
        return conversationService.close(ChatActor.support(authentication), conversationId,
                request == null ? null : request.getReason());
    }

    /** Mở lại hội thoại đã đóng (chỉ CUSTOMER_SUPPORT_MANAGE hoặc ADMIN); người thao tác trở thành người phụ trách. */
    @PostMapping("/conversations/{conversationId}/reopen")
    public ConversationResponse reopen(Authentication authentication, @PathVariable Long conversationId) {
        return conversationService.reopen(ChatActor.support(authentication), conversationId);
    }

    /** Lịch sử phân công/chuyển giao và trạng thái. */
    @GetMapping("/conversations/{conversationId}/history")
    public List<ChatHistoryEntryResponse> history(Authentication authentication, @PathVariable Long conversationId) {
        return conversationService.getHistory(ChatActor.support(authentication), conversationId);
    }

    /** Thông tin khách hàng phục vụ hỗ trợ (đơn hàng chỉ hiện khi có ORDER_READ/ORDER_MANAGE hoặc ADMIN). */
    @GetMapping("/conversations/{conversationId}/customer-context")
    public CustomerContextResponse customerContext(Authentication authentication, @PathVariable Long conversationId) {
        return conversationService.getCustomerContext(ChatActor.support(authentication), conversationId);
    }

    /** Nhân viên đủ điều kiện nhận chuyển giao/phân công. */
    @GetMapping("/assignable-staff")
    public List<ChatParticipantResponse> assignableStaff(Authentication authentication) {
        return conversationService.getAssignableStaff(ChatActor.support(authentication));
    }

    /** Thống kê nhanh: số hội thoại theo trạng thái, của tôi, tin chưa đọc. */
    @GetMapping("/stats")
    public ChatStatsResponse stats(Authentication authentication) {
        return conversationService.getStats(ChatActor.support(authentication));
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
                ChatActor.support(authentication), conversationId, request.getContentType(), fileName,
                request.getContentLengthLong(), request.getInputStream());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /** Hủy tệp đã upload nhưng chưa gửi (chỉ người upload). Tệp bị xóa khỏi Cloudinary. */
    @DeleteMapping("/attachments/{attachmentId}")
    public ResponseEntity<Void> cancelAttachment(Authentication authentication, @PathVariable Long attachmentId) {
        attachmentService.cancel(ChatActor.support(authentication), attachmentId);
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
        return attachmentService.createAccessUrls(ChatActor.support(authentication), conversationId, request.getAttachmentIds());
    }
}
