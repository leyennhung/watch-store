package com.watchstore.chat.controller;

import com.watchstore.chat.dto.AssignConversationRequest;
import com.watchstore.chat.dto.ChatMessageRequest;
import com.watchstore.chat.dto.ChatMessageResponse;
import com.watchstore.chat.dto.ConversationResponse;
import com.watchstore.chat.entity.ConversationStatus;
import com.watchstore.chat.service.ChatService;
import com.watchstore.media.dto.MediaUploadResponse;
import com.watchstore.media.enums.MediaPurpose;
import com.watchstore.media.service.CloudinaryMediaService;
import com.watchstore.user.entity.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/v1/chat")
@RequiredArgsConstructor
public class ChatRestController {

    private final ChatService chatService;
    private final CloudinaryMediaService cloudinaryMediaService;

    // ==========================================
    // 1. CUSTOMER ENDPOINTS
    // ==========================================

    /**
     * Khách hàng lấy hoặc tạo hội thoại hỗ trợ hiện tại
     */
    @GetMapping("/customer/conversation")
    public ResponseEntity<ConversationResponse> getOrCreateCustomerConversation(
            @AuthenticationPrincipal User currentUser
    ) {
        ConversationResponse response = chatService.getOrCreateCustomerConversation(currentUser);
        return ResponseEntity.ok(response);
    }

    /**
     * Lấy lịch sử tin nhắn của hội thoại có phân trang
     */
    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<Page<ChatMessageResponse>> getMessages(
            @PathVariable("id") Long conversationId,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "30") int size,
            @AuthenticationPrincipal User currentUser
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<ChatMessageResponse> messages = chatService.getMessages(conversationId, currentUser, pageable);
        return ResponseEntity.ok(messages);
    }

    /**
     * Gửi tin nhắn qua REST API (Fallback cho WebSocket)
     */
    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<ChatMessageResponse> sendMessageRest(
            @PathVariable("id") Long conversationId,
            @Valid @RequestBody ChatMessageRequest request,
            @AuthenticationPrincipal User currentUser
    ) {
        request.setConversationId(conversationId);
        ChatMessageResponse response = chatService.saveAndBroadcastMessage(request, currentUser);
        return ResponseEntity.ok(response);
    }

    /**
     * Upload ảnh chat lên Cloudinary
     */
    @PostMapping(value = "/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MediaUploadResponse> uploadChatImage(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User currentUser
    ) {
        log.info("User {} đang upload ảnh chat...", currentUser.getEmail());
        MediaUploadResponse response = cloudinaryMediaService.upload(file, MediaPurpose.CHAT);
        return ResponseEntity.ok(response);
    }

    // ==========================================
    // 2. STAFF & ADMIN ENDPOINTS
    // ==========================================

    /**
     * Lấy danh sách hội thoại đang chờ tiếp nhận
     */
    @GetMapping("/staff/waiting")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN') or hasAuthority('CUSTOMER_SUPPORT')")
    public ResponseEntity<List<ConversationResponse>> getWaitingConversations() {
        List<ConversationResponse> list = chatService.getWaitingConversations();
        return ResponseEntity.ok(list);
    }

    /**
     * Lấy danh sách hội thoại do Staff hiện tại phụ trách
     */
    @GetMapping("/staff/assigned")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN') or hasAuthority('CUSTOMER_SUPPORT')")
    public ResponseEntity<List<ConversationResponse>> getStaffAssignedConversations(
            @AuthenticationPrincipal User currentUser
    ) {
        List<ConversationResponse> list = chatService.getStaffAssignedConversations(currentUser.getId());
        return ResponseEntity.ok(list);
    }

    /**
     * Nhân viên bấm "Tiếp nhận" hội thoại (Concurrency-safe)
     */
    @PostMapping("/conversations/{id}/claim")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN') or hasAuthority('CUSTOMER_SUPPORT')")
    public ResponseEntity<ConversationResponse> claimConversation(
            @PathVariable("id") Long conversationId,
            @AuthenticationPrincipal User currentUser
    ) {
        ConversationResponse response = chatService.claimConversation(conversationId, currentUser);
        return ResponseEntity.ok(response);
    }

    /**
     * Đóng hội thoại
     */
    @PostMapping("/conversations/{id}/close")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN') or hasAuthority('CUSTOMER_SUPPORT')")
    public ResponseEntity<ConversationResponse> closeConversation(
            @PathVariable("id") Long conversationId,
            @AuthenticationPrincipal User currentUser
    ) {
        ConversationResponse response = chatService.closeConversation(conversationId, currentUser);
        return ResponseEntity.ok(response);
    }

    // ==========================================
    // 3. ADMIN DEDICATED ENDPOINTS
    // ==========================================

    /**
     * Quản trị viên xem tất cả các hội thoại (có filter trạng thái & nhân viên)
     */
    @GetMapping("/admin/conversations")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ConversationResponse>> getAllConversations(
            @RequestParam(name = "status", required = false) ConversationStatus status,
            @RequestParam(name = "staffId", required = false) UUID staffId
    ) {
        List<ConversationResponse> list = chatService.getAllConversations(status, staffId);
        return ResponseEntity.ok(list);
    }

    /**
     * Quản trị viên phân công hoặc chuyển giao hội thoại cho Staff khác
     */
    @PostMapping("/conversations/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ConversationResponse> assignStaff(
            @PathVariable("id") Long conversationId,
            @Valid @RequestBody AssignConversationRequest request,
            @AuthenticationPrincipal User currentUser
    ) {
        ConversationResponse response = chatService.assignStaff(
                conversationId,
                request.getStaffId(),
                request.getReason(),
                currentUser
        );
        return ResponseEntity.ok(response);
    }

    /**
     * Quản trị viên mở lại hội thoại đã đóng
     */
    @PostMapping("/conversations/{id}/reopen")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ConversationResponse> reopenConversation(
            @PathVariable("id") Long conversationId,
            @AuthenticationPrincipal User currentUser
    ) {
        ConversationResponse response = chatService.reopenConversation(conversationId, currentUser);
        return ResponseEntity.ok(response);
    }
}
