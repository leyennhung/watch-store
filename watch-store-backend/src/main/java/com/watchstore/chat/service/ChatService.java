package com.watchstore.chat.service;

import com.watchstore.chat.dto.ChatMessageRequest;
import com.watchstore.chat.dto.ChatMessageResponse;
import com.watchstore.chat.dto.ConversationResponse;
import com.watchstore.chat.entity.ChatAssignment;
import com.watchstore.chat.entity.ChatMessage;
import com.watchstore.chat.entity.Conversation;
import com.watchstore.chat.entity.ConversationStatus;
import com.watchstore.chat.entity.MessageType;
import com.watchstore.chat.repository.ChatAssignmentRepository;
import com.watchstore.chat.repository.ChatMessageRepository;
import com.watchstore.chat.repository.ConversationRepository;
import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.role.entity.Role;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ChatAssignmentRepository chatAssignmentRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final ChatAuthorizationService chatAuthorizationService;

    // ==========================================
    // 1. CUSTOMER WORKFLOW
    // ==========================================

    /**
     * Khách hàng lấy hội thoại đang mở (WAITING hoặc ACTIVE).
     * Nếu chưa có thì tự động tạo hội thoại mới ở trạng thái WAITING.
     */
    @Transactional
    public ConversationResponse getOrCreateCustomerConversation(User customer) {
        Optional<Conversation> existing = conversationRepository.findFirstByCustomer_IdAndStatusInOrderByCreatedAtDesc(
                customer.getId(),
                List.of(ConversationStatus.WAITING, ConversationStatus.ACTIVE)
        );

        if (existing.isPresent()) {
            return mapToConversationResponse(existing.get());
        }

        // Tạo mới
        LocalDateTime now = LocalDateTime.now();
        Conversation newConv = Conversation.builder()
                .customer(customer)
                .assignedStaff(null)
                .status(ConversationStatus.WAITING)
                .createdAt(now)
                .updatedAt(now)
                .build();

        Conversation saved = conversationRepository.save(newConv);
        log.info("Khách hàng {} đã tạo hội thoại hỗ trợ mới (ID: {})", customer.getEmail(), saved.getId());

        // Thông báo realtime cho STAFF/ADMIN về hội thoại chờ mới
        ConversationResponse response = mapToConversationResponse(saved);
        messagingTemplate.convertAndSend("/topic/chat/waiting", response);

        return response;
    }

    // ==========================================
    // 2. TIN NHẮN (GỬI, LƯU & BROADCAST)
    // ==========================================

    /**
     * Lưu tin nhắn và phát sự kiện realtime.
     * Áp dụng cho cả WebSocket destination và REST API.
     */
    @Transactional
    public ChatMessageResponse saveAndBroadcastMessage(ChatMessageRequest request, User sender) {
        Conversation conversation = conversationRepository.findById(request.getConversationId())
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy hội thoại"));

        /// Kiểm tra quyền gửi và trạng thái hội thoại
        chatAuthorizationService.validateSendMessage(conversation, sender);

        // 3. Chống gửi trùng lặp (Idempotent by clientMessageId)
        if (StringUtils.hasText(request.getClientMessageId())) {
            Optional<ChatMessage> duplicate = chatMessageRepository.findByConversation_IdAndClientMessageId(
                    conversation.getId(),
                    request.getClientMessageId()
            );
            if (duplicate.isPresent()) {
                log.info("Phát hiện gửi trùng tin nhắn clientMessageId: {}", request.getClientMessageId());
                return mapToMessageResponse(duplicate.get());
            }
        }

        // 4. Validate nội dung & ảnh
        if (request.getMessageType() == MessageType.IMAGE) {
            if (!StringUtils.hasText(request.getAttachmentUrl())) {
                throw new AppException(ErrorCode.INVALID_INPUT, "Ảnh đính kèm không được để trống URL");
            }
            // Đảm bảo URL ảnh thuộc Cloudinary tin cậy của hệ thống
            if (!request.getAttachmentUrl().contains("cloudinary.com")) {
                throw new AppException(ErrorCode.INVALID_INPUT, "URL ảnh không hợp lệ hoặc không thuộc hệ thống");
            }
        } else {
            if (!StringUtils.hasText(request.getContent())) {
                throw new AppException(ErrorCode.INVALID_INPUT, "Nội dung tin nhắn không được để trống");
            }
        }

        // 5. Lưu tin nhắn vào Database
        LocalDateTime now = LocalDateTime.now();
        ChatMessage message = ChatMessage.builder()
                .conversation(conversation)
                .sender(sender) // Gắn sender từ tài khoản xác thực
                .messageType(request.getMessageType() != null ? request.getMessageType() : MessageType.TEXT)
                .content(request.getContent())
                .attachmentUrl(request.getAttachmentUrl())
                .clientMessageId(request.getClientMessageId())
                .createdAt(now)
                .build();

        ChatMessage savedMessage = chatMessageRepository.save(message);

        // 6. Cập nhật lastMessage của hội thoại
        String preview = request.getMessageType() == MessageType.IMAGE ? "[Hình ảnh]" : request.getContent();
        if (preview != null && preview.length() > 400) {
            preview = preview.substring(0, 400) + "...";
        }
        conversation.setLastMessagePreview(preview);
        conversation.setLastMessageAt(now);
        conversation.setLastMessageSenderId(sender.getId());
        conversation.setUpdatedAt(now);
        conversationRepository.save(conversation);

        // 7. Chuẩn bị Response và Phát Realtime
        ChatMessageResponse response = mapToMessageResponse(savedMessage);

        // Gửi vào topic hội thoại cho tất cả các bên tham gia
        messagingTemplate.convertAndSend("/topic/chat/conversations/" + conversation.getId(), response);

        // Nếu hội thoại đang ở trạng thái WAITING và khách gửi tin nhắn -> Cập nhật kênh chờ
        if (conversation.getStatus() == ConversationStatus.WAITING) {
            messagingTemplate.convertAndSend("/topic/chat/waiting", mapToConversationResponse(conversation));
        }

        return response;
    }

    /**
     * Lấy lịch sử tin nhắn trong hội thoại có phân trang
     */
    @Transactional(readOnly = true)
    public Page<ChatMessageResponse> getMessages(Long conversationId, User user, Pageable pageable) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy hội thoại"));

        // Kiểm tra quyền đọc lịch sử
        chatAuthorizationService.validateAccessConversation(conversation, user);

        Page<ChatMessage> messages = chatMessageRepository.findByConversation_IdOrderByCreatedAtDesc(conversationId, pageable);
        return messages.map(this::mapToMessageResponse);
    }

    // ==========================================
    // 3. STAFF / ADMIN WORKFLOW (TIẾP NHẬN & PHÂN CÔNG)
    // ==========================================

    /**
     * Nhân viên tiếp nhận một hội thoại chưa có người phụ trách (Concurrency-Safe).
     */
    @Transactional
    public ConversationResponse claimConversation(Long conversationId, User staff) {
        LocalDateTime now = LocalDateTime.now();

        // 1. Thực hiện update có điều kiện chống xung đột đồng thời (optimistic update)
        int updatedRows = conversationRepository.claimConversation(conversationId, staff, now);
        if (updatedRows == 0) {
            throw new AppException(ErrorCode.RESOURCE_CONFLICT, "Hội thoại đã có nhân viên khác tiếp nhận hoặc không còn khả dụng.");
        }

        // 2. Lấy lại conversation sau khi update
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy hội thoại"));

        // 3. Ghi lịch sử phân công
        ChatAssignment assignment = ChatAssignment.builder()
                .conversation(conversation)
                .previousStaff(null)
                .newStaff(staff)
                .assignedBy(staff)
                .reason("Nhân viên tiếp nhận hỗ trợ")
                .assignedAt(now)
                .build();
        chatAssignmentRepository.save(assignment);

        log.info("Nhân viên {} ({}) đã tiếp nhận hội thoại ID: {}", staff.getFullName(), staff.getId(), conversationId);

        ConversationResponse response = mapToConversationResponse(conversation);

        // 4. Phát sự kiện realtime
        // - Thông báo kênh waiting để các staff khác xóa khỏi danh sách chờ
        messagingTemplate.convertAndSend("/topic/chat/waiting", response);
        // - Thông báo trong topic hội thoại
        messagingTemplate.convertAndSend("/topic/chat/conversations/" + conversationId, response);

        return response;
    }

    /**
     * Quản trị viên phân công hoặc chuyển giao hội thoại cho nhân viên khác.
     */
    @Transactional
    public ConversationResponse assignStaff(Long conversationId, UUID targetStaffId, String reason, User assignedBy) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy hội thoại"));

        User targetStaff = userRepository.findById(targetStaffId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND, "Không tìm thấy nhân viên được phân công"));

        User previousStaff = conversation.getAssignedStaff();
        LocalDateTime now = LocalDateTime.now();

        conversation.setAssignedStaff(targetStaff);
        conversation.setStatus(ConversationStatus.ACTIVE);
        conversation.setUpdatedAt(now);
        Conversation saved = conversationRepository.save(conversation);

        ChatAssignment assignment = ChatAssignment.builder()
                .conversation(saved)
                .previousStaff(previousStaff)
                .newStaff(targetStaff)
                .assignedBy(assignedBy)
                .reason(StringUtils.hasText(reason) ? reason : "Quản trị viên phân công")
                .assignedAt(now)
                .build();
        chatAssignmentRepository.save(assignment);

        log.info("Hội thoại ID: {} được chuyển từ {} sang {}", conversationId,
                previousStaff != null ? previousStaff.getEmail() : "None",
                targetStaff.getEmail());

        ConversationResponse response = mapToConversationResponse(saved);
        messagingTemplate.convertAndSend("/topic/chat/conversations/" + conversationId, response);
        messagingTemplate.convertAndSend("/topic/chat/waiting", response);

        return response;
    }

    /**
     * Đóng hội thoại khi giải quyết xong
     */
    @Transactional
    public ConversationResponse closeConversation(Long conversationId, User user) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy hội thoại"));

        boolean isAdmin = hasRole(user, "ADMIN");
        boolean isAssignedStaff = conversation.getAssignedStaff() != null &&
                conversation.getAssignedStaff().getId().equals(user.getId());

        if (!isAdmin && !isAssignedStaff) {
            throw new AppException(ErrorCode.FORBIDDEN, "Chỉ nhân viên phụ trách hoặc quản trị viên mới được đóng hội thoại.");
        }

        LocalDateTime now = LocalDateTime.now();
        conversation.setStatus(ConversationStatus.CLOSED);
        conversation.setClosedAt(now);
        conversation.setClosedBy(user);
        conversation.setUpdatedAt(now);

        Conversation saved = conversationRepository.save(conversation);
        log.info("Hội thoại ID: {} đã được đóng bởi {}", conversationId, user.getEmail());

        ConversationResponse response = mapToConversationResponse(saved);
        messagingTemplate.convertAndSend("/topic/chat/conversations/" + conversationId, response);

        return response;
    }

    /**
     * Mở lại hội thoại đã đóng (Dành riêng cho ADMIN)
     */
    @Transactional
    public ConversationResponse reopenConversation(Long conversationId, User admin) {
        if (!hasRole(admin, "ADMIN")) {
            throw new AppException(ErrorCode.FORBIDDEN, "Chỉ Quản trị viên mới có quyền mở lại hội thoại đã đóng.");
        }

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND, "Không tìm thấy hội thoại"));

        LocalDateTime now = LocalDateTime.now();
        conversation.setStatus(conversation.getAssignedStaff() != null ? ConversationStatus.ACTIVE : ConversationStatus.WAITING);
        conversation.setClosedAt(null);
        conversation.setClosedBy(null);
        conversation.setUpdatedAt(now);

        Conversation saved = conversationRepository.save(conversation);
        ConversationResponse response = mapToConversationResponse(saved);
        messagingTemplate.convertAndSend("/topic/chat/conversations/" + conversationId, response);

        return response;
    }

    // ==========================================
    // 4. DANH SÁCH HỘI THOẠI
    // ==========================================

    @Transactional(readOnly = true)
    public List<ConversationResponse> getWaitingConversations() {
        return conversationRepository.findByStatusOrderByLastMessageAtDesc(ConversationStatus.WAITING)
                .stream()
                .map(this::mapToConversationResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> getStaffAssignedConversations(UUID staffId) {
        return conversationRepository.findByAssignedStaff_IdAndStatusOrderByLastMessageAtDesc(staffId, ConversationStatus.ACTIVE)
                .stream()
                .map(this::mapToConversationResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> getAllConversations(ConversationStatus status, UUID staffId) {
        List<Conversation> list;
        if (status != null && staffId != null) {
            list = conversationRepository.findByAssignedStaff_IdAndStatusOrderByLastMessageAtDesc(staffId, status);
        } else if (status != null) {
            list = conversationRepository.findByStatusOrderByLastMessageAtDesc(status);
        } else if (staffId != null) {
            list = conversationRepository.findByAssignedStaff_IdOrderByLastMessageAtDesc(staffId);
        } else {
            list = conversationRepository.findAll();
            list.sort((a, b) -> {
                LocalDateTime t1 = a.getLastMessageAt() != null ? a.getLastMessageAt() : a.getCreatedAt();
                LocalDateTime t2 = b.getLastMessageAt() != null ? b.getLastMessageAt() : b.getCreatedAt();
                return t2.compareTo(t1);
            });
        }

        return list.stream().map(this::mapToConversationResponse).collect(Collectors.toList());
    }
    private boolean hasRole(User user, String roleName) {
        if (user == null || user.getRoles() == null) return false;
        return user.getRoles().stream()
                .map(Role::getName)
                .anyMatch(r -> r.equalsIgnoreCase(roleName) || r.equalsIgnoreCase("ROLE_" + roleName));
    }

    public ConversationResponse mapToConversationResponse(Conversation c) {
        return ConversationResponse.builder()
                .id(c.getId())
                .customerId(c.getCustomer().getId())
                .customerName(c.getCustomer().getFullName())
                .customerEmail(c.getCustomer().getEmail())
                .assignedStaffId(c.getAssignedStaff() != null ? c.getAssignedStaff().getId() : null)
                .assignedStaffName(c.getAssignedStaff() != null ? c.getAssignedStaff().getFullName() : null)
                .status(c.getStatus())
                .lastMessagePreview(c.getLastMessagePreview())
                .lastMessageAt(c.getLastMessageAt())
                .lastMessageSenderId(c.getLastMessageSenderId())
                .closedAt(c.getClosedAt())
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .build();
    }

    public ChatMessageResponse mapToMessageResponse(ChatMessage m) {
        String roleStr = "CUSTOMER";
        if (hasRole(m.getSender(), "ADMIN")) {
            roleStr = "ADMIN";
        } else if (hasRole(m.getSender(), "STAFF")) {
            roleStr = "STAFF";
        }

        return ChatMessageResponse.builder()
                .id(m.getId())
                .conversationId(m.getConversation().getId())
                .senderId(m.getSender().getId())
                .senderName(m.getSender().getFullName())
                .senderRole(roleStr)
                .messageType(m.getMessageType())
                .content(m.getContent())
                .attachmentUrl(m.getAttachmentUrl())
                .clientMessageId(m.getClientMessageId())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
