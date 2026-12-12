package com.watchstore.chat.service;

import com.watchstore.chat.config.ChatProperties;
import com.watchstore.chat.constant.ChatPermissions;
import com.watchstore.chat.dto.*;
import com.watchstore.chat.entity.ChatAssignment;
import com.watchstore.chat.entity.ChatConversation;
import com.watchstore.chat.entity.ChatMessage;
import com.watchstore.chat.entity.ChatStatusHistory;
import com.watchstore.chat.enums.AssignmentAction;
import com.watchstore.chat.enums.ChatEventType;
import com.watchstore.chat.enums.ConversationStatus;
import com.watchstore.chat.enums.MessageSenderType;
import com.watchstore.chat.event.ChatConversationChangedEvent;
import com.watchstore.chat.event.ChatMessageReadEvent;
import com.watchstore.chat.exception.ChatErrorCode;
import com.watchstore.chat.exception.ChatException;
import com.watchstore.chat.mapper.ChatMapper;
import com.watchstore.chat.mapper.ChatViewer;
import com.watchstore.chat.repository.*;
import com.watchstore.order.entity.Order;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Vòng đời hội thoại hỗ trợ: tạo, tiếp nhận, phân công, chuyển giao, trả về hàng chờ,
 * giải quyết, đóng, mở lại, tự đóng; đánh dấu đã đọc; truy vấn danh sách/chi tiết.
 *
 * Mọi thao tác ghi đều: (1) khóa dòng hội thoại, (2) kiểm tra quyền + trạng thái trên dữ liệu mới nhất,
 * (3) ghi lịch sử, (4) phát domain event — event chỉ được đẩy qua WebSocket sau khi commit.
 */
@Service
@RequiredArgsConstructor
public class ChatConversationService {

    private static final int REASON_MAX_LENGTH = 255;

    private final ChatConversationRepository conversationRepository;
    private final ChatAssignmentRepository assignmentRepository;
    private final ChatStatusHistoryRepository statusHistoryRepository;
    private final ChatLookupRepository lookupRepository;
    private final ChatMessageService messageService;
    private final ChatConversationSupport support;
    private final ChatAccessPolicy accessPolicy;
    private final ChatRateLimitService rateLimitService;
    private final ChatMapper mapper;
    private final ChatProperties properties;
    private final EntityManager entityManager;
    private final ApplicationEventPublisher events;

    // ===================================================================== KHÁCH HÀNG

    public record CreateResult(CreateConversationResponse body, boolean created) {
    }

    /**
     * Khách hàng bắt đầu hội thoại (kèm tin nhắn đầu tiên nếu có).
     *
     * Đảm bảo mỗi khách chỉ có một hội thoại chưa đóng: khóa dòng users của khách
     * (SELECT ... FOR UPDATE, không ghi dữ liệu) để tuần tự hóa các request tạo đồng thời.
     * Gửi lại cùng clientMessageId trả về hội thoại/tin nhắn đã tạo (idempotent).
     *
     * @throws ChatException 409 CHAT_OPEN_CONVERSATION_EXISTS (kèm conversationId) nếu đã có hội thoại mở,
     *                       404 nếu đơn hàng không thuộc khách hoặc sản phẩm không tồn tại
     */
    @Transactional
    public CreateResult createConversation(ChatActor actor, CreateConversationRequest request) {
        String content = messageService.normalizeContent(request.getContent());
        if (content != null) {
            if (!StringUtils.hasText(request.getClientMessageId())) {
                throw new ChatException(ChatErrorCode.CHAT_INVALID_REQUEST, "clientMessageId là bắt buộc khi có nội dung");
            }
            messageService.validatePayload(content, List.of());
        }

        lookupRepository.lockUserRow(actor.userId().toString());

        List<ChatConversation> open = conversationRepository.findOpenByCustomer(
                actor.userId(), ConversationStatus.CLOSED, PageRequest.of(0, 1));
        if (!open.isEmpty()) {
            ChatConversation existing = open.get(0);
            // Gửi lại request tạo hội thoại (mạng chập chờn): trả lại kết quả cũ thay vì báo lỗi.
            if (content != null) {
                Optional<ChatMessageService.SendResult> retry = findFirstMessageRetry(actor, existing, request.getClientMessageId());
                if (retry.isPresent()) {
                    return new CreateResult(new CreateConversationResponse(
                            toCustomerResponse(existing, actor), retry.get().message()), false);
                }
            }
            throw new ChatException(ChatErrorCode.CHAT_OPEN_CONVERSATION_EXISTS, null,
                    Map.of("conversationId", existing.getId()));
        }

        rateLimitService.check("conv", actor.userId(), properties.getRateLimit().getConversationsPerHour(), 3600);

        if (request.getOrderId() != null
                && lookupRepository.findCustomerOrder(request.getOrderId(), actor.userId()).isEmpty()) {
            throw new ChatException(ChatErrorCode.CHAT_ORDER_NOT_FOUND);
        }
        if (request.getProductId() != null
                && lookupRepository.findProductsByIds(List.of(request.getProductId())).isEmpty()) {
            throw new ChatException(ChatErrorCode.CHAT_PRODUCT_NOT_FOUND);
        }

        LocalDateTime now = LocalDateTime.now().withNano(0);
        ChatConversation conversation = conversationRepository.save(ChatConversation.builder()
                .customer(entityManager.getReference(User.class, actor.userId()))
                .status(ConversationStatus.WAITING)
                .topic(request.getTopic())
                .relatedOrderId(request.getOrderId())
                .relatedProductId(request.getProductId())
                .lastMessageAt(now)
                .createdAt(now)
                .build());
        statusHistoryRepository.save(ChatStatusHistory.builder()
                .conversationId(conversation.getId())
                .toStatus(ConversationStatus.WAITING)
                .changedBy(actor.userId())
                .build());

        ChatMessageResponse firstMessage = null;
        if (content != null) {
            ChatMessage message = messageService.insertMessage(actor, conversation, request.getClientMessageId(), content, List.of());
            firstMessage = mapper.toMessage(message, actor.userId(), ChatViewer.customer(actor.userId()));
        }

        events.publishEvent(new ChatConversationChangedEvent(
                conversation.getId(), ChatEventType.CONVERSATION_CREATED, null, null));

        ChatConversation reloaded = conversationRepository.findDetailById(conversation.getId()).orElseThrow();
        return new CreateResult(new CreateConversationResponse(toCustomerResponse(reloaded, actor), firstMessage), true);
    }

    private Optional<ChatMessageService.SendResult> findFirstMessageRetry(ChatActor actor, ChatConversation c, String clientMessageId) {
        try {
            return messageService.findExistingForRetry(actor, c.getId(), clientMessageId);
        } catch (ChatException e) {
            return Optional.empty();
        }
    }

    /** Hội thoại chưa đóng hiện tại của khách hàng (null nếu chưa có). */
    @Transactional(readOnly = true)
    public ConversationResponse getCurrentConversation(ChatActor actor) {
        return conversationRepository.findOpenByCustomer(actor.userId(), ConversationStatus.CLOSED, PageRequest.of(0, 1))
                .stream().findFirst()
                .map(c -> toCustomerResponse(c, actor))
                .orElse(null);
    }

    /** Số tin nhắn chưa đọc của khách hàng (hội thoại đang mở). */
    @Transactional(readOnly = true)
    public UnreadCountResponse getCustomerUnreadCount(ChatActor actor) {
        long count = conversationRepository.findOpenByCustomer(actor.userId(), ConversationStatus.CLOSED, PageRequest.of(0, 1))
                .stream().findFirst().map(ChatConversation::getCustomerUnreadCount).orElse(0);
        return new UnreadCountResponse(count);
    }

    /** Lịch sử các hội thoại của khách hàng (mới nhất trước), cursor là id hội thoại. */
    @Transactional(readOnly = true)
    public CursorPageResponse<ConversationResponse> listCustomerConversations(ChatActor actor, String cursor, Integer size) {
        Long cursorId = null;
        if (StringUtils.hasText(cursor)) {
            try {
                cursorId = Long.parseLong(cursor);
            } catch (NumberFormatException e) {
                throw new ChatException(ChatErrorCode.CHAT_INVALID_CURSOR);
            }
        }
        int pageSize = clamp(size, 10, 20);
        List<ChatConversation> rows = new ArrayList<>(conversationRepository.findCustomerHistory(
                actor.userId(), cursorId, PageRequest.of(0, pageSize + 1)));
        boolean hasMore = rows.size() > pageSize;
        if (hasMore) rows = rows.subList(0, pageSize);
        ChatConversationSupport.Extras extras = support.loadExtras(rows);
        ChatViewer viewer = ChatViewer.customer(actor.userId());
        List<ConversationResponse> items = rows.stream()
                .map(c -> mapper.toConversation(c, viewer, extras.order(c), extras.product(c), null))
                .toList();
        String next = hasMore && !rows.isEmpty() ? String.valueOf(rows.get(rows.size() - 1).getId()) : null;
        return new CursorPageResponse<>(items, next, hasMore);
    }

    /** Chi tiết hội thoại (dùng chung cho khách hàng và phía hỗ trợ, theo góc nhìn của actor). */
    @Transactional(readOnly = true)
    public ConversationResponse getConversation(ChatActor actor, Long conversationId) {
        ChatConversation c = conversationRepository.findDetailById(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, c);
        return actor.isCustomerContext() ? toCustomerResponse(c, actor) : toSupportResponse(c, actor);
    }

    // ===================================================================== ĐÃ ĐỌC

    /**
     * Đánh dấu đã đọc tới {@code lastReadMessageId} cho phía của người gọi (khách hàng hoặc đội hỗ trợ).
     * Con trỏ đã đọc chỉ tiến lên, không lùi; số tin chưa đọc được tính lại chính xác từ DB.
     */
    @Transactional
    public ConversationResponse markRead(ChatActor actor, Long conversationId, Long lastReadMessageId) {
        ChatConversation c = conversationRepository.findByIdForUpdate(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, c);

        if (c.getLastMessageId() != null) {
            long target = Math.min(lastReadMessageId, c.getLastMessageId());
            boolean customerSide = actor.isCustomerContext();
            Long current = customerSide ? c.getCustomerLastReadMessageId() : c.getSupportLastReadMessageId();
            if (current == null || target > current) {
                if (customerSide) {
                    c.setCustomerLastReadMessageId(target);
                    c.setCustomerUnreadCount((int) messageService.countSupportMessagesAfter(c, target));
                } else {
                    c.setSupportLastReadMessageId(target);
                    c.setSupportUnreadCount((int) messageService.countCustomerMessagesAfter(c, target));
                }
                events.publishEvent(new ChatMessageReadEvent(c.getId(), customerSide, target));
            }
        }
        return getConversationAfterWrite(actor, c.getId());
    }

    // ===================================================================== PHÍA HỖ TRỢ: TRUY VẤN

    /**
     * Danh sách hội thoại cho STAFF/ADMIN, phân trang keyset theo hoạt động gần nhất.
     * STAFF không có CUSTOMER_SUPPORT_MANAGE chỉ thấy hội thoại WAITING và hội thoại mình phụ trách
     * (lọc ngay trong truy vấn, không lọc ở frontend).
     *
     * @param assignee "me" | "unassigned" | UUID nhân viên (UUID chỉ dành cho supervisor) | null
     */
    @Transactional(readOnly = true)
    public CursorPageResponse<ConversationResponse> listSupportConversations(
            ChatActor actor, ConversationStatus status, String assignee, boolean unreadOnly,
            String q, String cursor, Integer size) {

        UUID restrictUserId = actor.isSupervisor() ? null : actor.userId();
        String assigneeMode = "ALL";
        UUID assigneeId = null;
        if (StringUtils.hasText(assignee)) {
            if ("me".equalsIgnoreCase(assignee)) {
                assigneeMode = "USER";
                assigneeId = actor.userId();
            } else if ("unassigned".equalsIgnoreCase(assignee)) {
                assigneeMode = "UNASSIGNED";
            } else {
                if (!actor.isSupervisor()) {
                    throw new ChatException(ChatErrorCode.CHAT_FORBIDDEN, "Bạn chỉ được lọc hội thoại của chính mình");
                }
                try {
                    assigneeId = UUID.fromString(assignee);
                    assigneeMode = "USER";
                } catch (IllegalArgumentException e) {
                    throw new ChatException(ChatErrorCode.CHAT_INVALID_REQUEST, "Mã nhân viên không hợp lệ");
                }
            }
        }

        String like = null;
        if (StringUtils.hasText(q)) {
            String trimmed = q.trim().toLowerCase(Locale.ROOT);
            if (trimmed.length() > 100) trimmed = trimmed.substring(0, 100);
            like = "%" + trimmed.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        }

        LocalDateTime cursorAt = null;
        Long cursorId = null;
        if (StringUtils.hasText(cursor)) {
            Object[] decoded = decodeCursor(cursor);
            cursorAt = (LocalDateTime) decoded[0];
            cursorId = (Long) decoded[1];
        }

        int pageSize = clamp(size, 20, properties.getConversationPageSizeMax());
        List<ChatConversation> rows = new ArrayList<>(conversationRepository.searchForSupport(
                status, ConversationStatus.WAITING, restrictUserId, assigneeMode, assigneeId,
                unreadOnly, like, cursorAt, cursorId, PageRequest.of(0, pageSize + 1)));
        boolean hasMore = rows.size() > pageSize;
        if (hasMore) rows = rows.subList(0, pageSize);

        ChatConversationSupport.Extras extras = support.loadExtras(rows);
        ChatViewer viewer = ChatViewer.support(actor.userId());
        List<ConversationResponse> items = rows.stream()
                .map(c -> mapper.toConversation(c, viewer, extras.order(c), extras.product(c), null))
                .toList();

        String next = null;
        if (hasMore && !rows.isEmpty()) {
            ChatConversation last = rows.get(rows.size() - 1);
            if (last.getLastMessageAt() != null) {
                next = encodeCursor(last.getLastMessageAt(), last.getId());
            } else {
                hasMore = false;
            }
        }
        return new CursorPageResponse<>(items, next, hasMore);
    }

    /** Thống kê nhanh trong phạm vi được xem. */
    @Transactional(readOnly = true)
    public ChatStatsResponse getStats(ChatActor actor) {
        UUID restrict = actor.isSupervisor() ? null : actor.userId();
        Map<ConversationStatus, Long> counts = new EnumMap<>(ConversationStatus.class);
        for (Object[] row : conversationRepository.countByStatus(restrict, ConversationStatus.WAITING)) {
            counts.merge((ConversationStatus) row[0], (Long) row[1], Long::sum);
        }
        return ChatStatsResponse.builder()
                .waiting(counts.getOrDefault(ConversationStatus.WAITING, 0L))
                .inProgress(counts.getOrDefault(ConversationStatus.IN_PROGRESS, 0L))
                .resolved(counts.getOrDefault(ConversationStatus.RESOLVED, 0L))
                .closed(counts.getOrDefault(ConversationStatus.CLOSED, 0L))
                .mineInProgress(conversationRepository.countAssigned(actor.userId(), ConversationStatus.IN_PROGRESS))
                .supportUnread(conversationRepository.sumSupportUnread(
                        List.of(ConversationStatus.WAITING, ConversationStatus.IN_PROGRESS), restrict, ConversationStatus.WAITING))
                .build();
    }

    /** Danh sách nhân viên đủ điều kiện nhận chuyển giao/phân công (ACTIVE và có quyền hỗ trợ hoặc ADMIN). */
    @Transactional(readOnly = true)
    public List<ChatParticipantResponse> getAssignableStaff(ChatActor actor) {
        ChatViewer viewer = ChatViewer.support(actor.userId());
        return lookupRepository.findSupportAgents(UserStatus.ACTIVE, ChatPermissions.ADMIN_ROLE_NAME,
                        ChatConversationSupport.SUPPORT_PERMISSIONS).stream()
                .map(u -> mapper.participant(u, MessageSenderType.STAFF, viewer))
                .toList();
    }

    /**
     * Thông tin khách hàng phục vụ hỗ trợ. Chỉ khi người gọi xem được hội thoại.
     * Đơn hàng gần đây chỉ trả về khi có ORDER_READ/ORDER_MANAGE hoặc là ADMIN.
     */
    @Transactional(readOnly = true)
    public CustomerContextResponse getCustomerContext(ChatActor actor, Long conversationId) {
        ChatConversation c = conversationRepository.findDetailById(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, c);
        User customer = c.getCustomer();

        CustomerContextResponse.CustomerContextResponseBuilder builder = CustomerContextResponse.builder()
                .id(customer.getId())
                .fullName(customer.getFullName())
                .email(customer.getEmail())
                .phone(customer.getPhone())
                .avatarUrl(customer.getAvatarUrl())
                .memberSince(customer.getCreatedAt())
                .ordersVisible(actor.canViewOrders());

        if (actor.canViewOrders()) {
            List<Order> recent = lookupRepository.findRecentOrdersOfCustomer(customer.getId(), PageRequest.of(0, 5));
            builder.orderCount(lookupRepository.countOrdersOfCustomer(customer.getId()))
                    .recentOrders(recent.stream().map(o -> CustomerContextResponse.OrderSummary.builder()
                            .id(o.getId())
                            .orderCode(o.getOrderCode())
                            .status(o.getStatus() == null ? null : o.getStatus().name())
                            .totalAmount(o.getTotalAmount())
                            .createdAt(o.getCreatedAt())
                            .build()).toList());
        }
        return builder.build();
    }

    /** Lịch sử phân công và trạng thái của hội thoại (chỉ phía hỗ trợ). */
    @Transactional(readOnly = true)
    public List<ChatHistoryEntryResponse> getHistory(ChatActor actor, Long conversationId) {
        ChatConversation c = conversationRepository.findDetailById(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, c);

        List<ChatAssignment> assignments = assignmentRepository.findByConversationIdOrderByAssignedAtAscIdAsc(conversationId);
        List<ChatStatusHistory> statuses = statusHistoryRepository.findByConversationIdOrderByChangedAtAscIdAsc(conversationId);

        Set<UUID> userIds = new HashSet<>();
        assignments.forEach(a -> {
            userIds.add(a.getAssignedBy());
            userIds.add(a.getPreviousStaffId());
            userIds.add(a.getNewStaffId());
        });
        statuses.forEach(s -> userIds.add(s.getChangedBy()));
        userIds.remove(null);
        Map<UUID, User> users = userIds.stream()
                .map(id -> lookupRepository.findUserById(id).orElse(null))
                .filter(Objects::nonNull)
                .collect(Collectors.toMap(User::getId, Function.identity()));

        ChatViewer viewer = ChatViewer.support(actor.userId());
        Function<UUID, ChatParticipantResponse> person = id -> id == null ? null
                : mapper.participant(users.get(id),
                Objects.equals(id, c.getCustomerId()) ? MessageSenderType.CUSTOMER : MessageSenderType.STAFF, viewer);

        List<ChatHistoryEntryResponse> entries = new ArrayList<>();
        assignments.forEach(a -> entries.add(ChatHistoryEntryResponse.builder()
                .id("A-" + a.getId())
                .kind("ASSIGNMENT")
                .action(a.getAction() == null ? AssignmentAction.ASSIGN.name() : a.getAction().name())
                .actor(person.apply(a.getAssignedBy()))
                .previousStaff(person.apply(a.getPreviousStaffId()))
                .newStaff(person.apply(a.getNewStaffId()))
                .reason(a.getReason())
                .at(a.getAssignedAt())
                .build()));
        statuses.forEach(s -> entries.add(ChatHistoryEntryResponse.builder()
                .id("S-" + s.getId())
                .kind("STATUS")
                .fromStatus(s.getFromStatus() == null ? null : s.getFromStatus().name())
                .toStatus(s.getToStatus().name())
                .actor(person.apply(s.getChangedBy()))
                .reason(s.getReason())
                .at(s.getChangedAt())
                .build()));
        entries.sort(Comparator.comparing(ChatHistoryEntryResponse::getAt, Comparator.nullsFirst(Comparator.naturalOrder())));
        return entries;
    }

    // ===================================================================== PHÍA HỖ TRỢ: THAO TÁC

    /**
     * Nhân viên tự tiếp nhận hội thoại đang chờ.
     * Hai nhân viên tiếp nhận cùng lúc: khóa dòng hội thoại khiến request thứ hai chỉ chạy sau khi
     * request đầu commit, lúc đó trạng thái đã là IN_PROGRESS nên nhận 409 CHAT_ALREADY_ASSIGNED.
     */
    @Transactional
    public ConversationResponse claim(ChatActor actor, Long conversationId) {
        ChatConversation c = conversationRepository.findByIdForUpdate(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        if (!accessPolicy.canView(actor, c)) {
            // Người thua trong lượt tiếp nhận đồng thời không còn quyền xem (hội thoại đã thuộc người khác):
            // báo "đã được tiếp nhận" thay vì 404, để giao diện không hiểu nhầm là mất quyền/không tồn tại.
            throw new ChatException(c.getStatus() != ConversationStatus.WAITING
                    ? ChatErrorCode.CHAT_ALREADY_ASSIGNED : ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND);
        }
        if (!accessPolicy.canClaim(actor, c)) {
            throw new ChatException(c.getAssignedStaff() != null || c.getStatus() == ConversationStatus.IN_PROGRESS
                    ? ChatErrorCode.CHAT_ALREADY_ASSIGNED : ChatErrorCode.CHAT_INVALID_STATUS);
        }
        assignTo(c, actor.userId(), actor.userId(), AssignmentAction.CLAIM, null, ChatEventType.CONVERSATION_ASSIGNED);
        return getConversationAfterWrite(actor, conversationId);
    }

    /** Supervisor phân công (hoặc phân công lại) hội thoại cho nhân viên đủ điều kiện. */
    @Transactional
    public ConversationResponse assign(ChatActor actor, Long conversationId, UUID staffId, String reason) {
        ChatConversation c = lockForSupport(actor, conversationId);
        if (!accessPolicy.canAssign(actor, c)) {
            throw forbiddenOrInvalid(actor, c);
        }
        requireEligibleTarget(staffId, c);
        assignTo(c, staffId, actor.userId(), AssignmentAction.ASSIGN, normalizeReason(reason, false),
                c.getAssignedStaff() == null ? ChatEventType.CONVERSATION_ASSIGNED : ChatEventType.CONVERSATION_TRANSFERRED);
        return getConversationAfterWrite(actor, conversationId);
    }

    /**
     * Chuyển giao hội thoại. STAFF chỉ chuyển hội thoại mình đang phụ trách; người nhận phải đủ điều kiện
     * (kiểm tra từ DB) và khác người đang phụ trách. Lý do là bắt buộc và chỉ hiển thị nội bộ.
     */
    @Transactional
    public ConversationResponse transfer(ChatActor actor, Long conversationId, UUID staffId, String reason) {
        ChatConversation c = lockForSupport(actor, conversationId);
        if (!accessPolicy.canTransfer(actor, c)) {
            throw forbiddenOrInvalid(actor, c);
        }
        requireEligibleTarget(staffId, c);
        assignTo(c, staffId, actor.userId(), AssignmentAction.TRANSFER, normalizeReason(reason, true),
                ChatEventType.CONVERSATION_TRANSFERRED);
        return getConversationAfterWrite(actor, conversationId);
    }

    /** Trả hội thoại về hàng chờ (người phụ trách hoặc supervisor). */
    @Transactional
    public ConversationResponse release(ChatActor actor, Long conversationId) {
        ChatConversation c = lockForSupport(actor, conversationId);
        if (!accessPolicy.canRelease(actor, c)) {
            throw forbiddenOrInvalid(actor, c);
        }
        UUID previous = c.getAssignedStaffId();
        c.setAssignedStaff(null);
        c.setAssignedAt(null);
        support.changeStatus(c, ConversationStatus.WAITING, actor.userId(), null);
        support.recordAssignment(c, previous, null, actor.userId(), AssignmentAction.RELEASE, null);
        support.appendSystemMessage(c, "CONVERSATION_RELEASED", "Cuộc hội thoại đang chờ nhân viên hỗ trợ tiếp nhận");
        events.publishEvent(new ChatConversationChangedEvent(c.getId(), ChatEventType.CONVERSATION_STATUS_CHANGED,
                previous, ConversationStatus.IN_PROGRESS));
        return getConversationAfterWrite(actor, conversationId);
    }

    /** Đánh dấu đã giải quyết. Hội thoại tự đóng sau {@code app.chat.auto-close-after} nếu khách không nhắn lại. */
    @Transactional
    public ConversationResponse resolve(ChatActor actor, Long conversationId) {
        ChatConversation c = lockForSupport(actor, conversationId);
        if (!accessPolicy.canResolve(actor, c)) {
            throw forbiddenOrInvalid(actor, c);
        }
        c.setResolvedAt(LocalDateTime.now().withNano(0));
        c.setResolvedBy(actor.userId());
        support.changeStatus(c, ConversationStatus.RESOLVED, actor.userId(), null);
        support.appendSystemMessage(c, "CONVERSATION_RESOLVED",
                "Cuộc hội thoại đã được đánh dấu là đã giải quyết. Bạn có thể nhắn tiếp nếu cần hỗ trợ thêm.");
        events.publishEvent(new ChatConversationChangedEvent(c.getId(), ChatEventType.CONVERSATION_STATUS_CHANGED,
                c.getAssignedStaffId(), ConversationStatus.IN_PROGRESS));
        return getConversationAfterWrite(actor, conversationId);
    }

    /** Supervisor đóng hội thoại (ví dụ spam hoặc đã hoàn tất). Không xóa tin nhắn hay tệp đính kèm. */
    @Transactional
    public ConversationResponse close(ChatActor actor, Long conversationId, String reason) {
        ChatConversation c = lockForSupport(actor, conversationId);
        if (!accessPolicy.canClose(actor, c)) {
            throw forbiddenOrInvalid(actor, c);
        }
        closeInternal(c, actor.userId(), normalizeReason(reason, false));
        return getConversationAfterWrite(actor, conversationId);
    }

    /**
     * Supervisor mở lại hội thoại đã đóng và tự phụ trách. Không cho phép nếu khách đang có hội thoại mở khác
     * (khóa dòng users của khách giống khi tạo hội thoại để tránh tạo trùng đồng thời).
     */
    // READ COMMITTED: kiểm tra "khách có hội thoại mở khác" sau khi khóa phải thấy hội thoại khách vừa tạo
    // (lần đọc snapshot trước khóa ở REPEATABLE READ sẽ che mất nó).
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ConversationResponse reopen(ChatActor actor, Long conversationId) {
        ChatConversation snapshot = conversationRepository.findDetailById(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, snapshot);
        lookupRepository.lockUserRow(snapshot.getCustomerId().toString());

        ChatConversation c = lockForSupport(actor, conversationId);
        if (!accessPolicy.canReopen(actor, c)) {
            throw forbiddenOrInvalid(actor, c);
        }
        boolean hasOther = conversationRepository.findOpenByCustomer(c.getCustomerId(), ConversationStatus.CLOSED, PageRequest.of(0, 1))
                .stream().anyMatch(o -> !o.getId().equals(c.getId()));
        if (hasOther) {
            throw new ChatException(ChatErrorCode.CHAT_INVALID_STATUS, "Khách hàng đang có một cuộc hội thoại khác chưa kết thúc");
        }
        UUID previousAssignee = c.getAssignedStaffId();
        c.setClosedAt(null);
        c.setClosedBy(null);
        c.setResolvedAt(null);
        c.setResolvedBy(null);
        c.setAssignedStaff(entityManager.getReference(User.class, actor.userId()));
        c.setAssignedAt(LocalDateTime.now().withNano(0));
        support.changeStatus(c, ConversationStatus.IN_PROGRESS, actor.userId(), null);
        support.recordAssignment(c, previousAssignee, actor.userId(), actor.userId(), AssignmentAction.ASSIGN, "Mở lại hội thoại");
        support.appendSystemMessage(c, "CONVERSATION_REOPENED", "Cuộc hội thoại đã được mở lại");
        events.publishEvent(new ChatConversationChangedEvent(c.getId(), ChatEventType.CONVERSATION_STATUS_CHANGED,
                previousAssignee, ConversationStatus.CLOSED));
        return getConversationAfterWrite(actor, conversationId);
    }

    /**
     * Tự đóng một hội thoại RESOLVED quá hạn (gọi từ job, mỗi hội thoại một transaction).
     * Kiểm tra lại điều kiện sau khi khóa: nếu khách vừa nhắn lại (đã mở lại) thì bỏ qua.
     */
    @Transactional
    public boolean autoClose(Long conversationId, LocalDateTime cutoff) {
        ChatConversation c = conversationRepository.findByIdForUpdate(conversationId).orElse(null);
        if (c == null || c.getStatus() != ConversationStatus.RESOLVED
                || c.getResolvedAt() == null || c.getResolvedAt().isAfter(cutoff)) {
            return false;
        }
        closeInternal(c, null, "Tự động đóng sau thời gian không hoạt động");
        return true;
    }

    private void closeInternal(ChatConversation c, UUID actorId, String reason) {
        ConversationStatus previous = c.getStatus();
        c.setClosedAt(LocalDateTime.now().withNano(0));
        c.setClosedBy(actorId);
        support.changeStatus(c, ConversationStatus.CLOSED, actorId, reason);
        support.appendSystemMessage(c, "CONVERSATION_CLOSED", "Cuộc hội thoại đã kết thúc");
        events.publishEvent(new ChatConversationChangedEvent(c.getId(), ChatEventType.CONVERSATION_STATUS_CHANGED,
                c.getAssignedStaffId(), previous));
    }

    /** Gán người phụ trách, ghi lịch sử, thêm tin nhắn hệ thống và phát event. */
    private void assignTo(ChatConversation c, UUID staffId, UUID actorId, AssignmentAction action,
                          String reason, ChatEventType eventType) {
        UUID previousAssignee = c.getAssignedStaffId();
        ConversationStatus previousStatus = c.getStatus();
        User staff = entityManager.find(User.class, staffId);
        c.setAssignedStaff(staff);
        c.setAssignedAt(LocalDateTime.now().withNano(0));
        if (c.getStatus() != ConversationStatus.IN_PROGRESS) {
            support.changeStatus(c, ConversationStatus.IN_PROGRESS, actorId, null);
        }
        support.recordAssignment(c, previousAssignee, staffId, actorId, action, reason);
        String text = previousAssignee == null
                ? support.staffDisplayName(staff) + " đã tiếp nhận cuộc hội thoại"
                : "Cuộc hội thoại đã được chuyển cho " + support.staffDisplayName(staff);
        support.appendSystemMessage(c, previousAssignee == null ? "CONVERSATION_ASSIGNED" : "CONVERSATION_TRANSFERRED", text);
        events.publishEvent(new ChatConversationChangedEvent(c.getId(), eventType, previousAssignee, previousStatus));
    }

    private void requireEligibleTarget(UUID staffId, ChatConversation c) {
        if (staffId == null) {
            throw new ChatException(ChatErrorCode.CHAT_INVALID_REQUEST, "Vui lòng chọn nhân viên");
        }
        if (Objects.equals(staffId, c.getAssignedStaffId())) {
            throw new ChatException(ChatErrorCode.CHAT_INVALID_REQUEST, "Nhân viên này đang phụ trách cuộc hội thoại");
        }
        if (Objects.equals(staffId, c.getCustomerId()) || !support.isEligibleAgent(staffId)) {
            throw new ChatException(ChatErrorCode.CHAT_STAFF_NOT_ELIGIBLE);
        }
    }

    private ChatConversation lockForSupport(ChatActor actor, Long conversationId) {
        ChatConversation c = conversationRepository.findByIdForUpdate(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, c);
        return c;
    }

    private ChatException forbiddenOrInvalid(ChatActor actor, ChatConversation c) {
        boolean ownsOrSupervises = actor.isSupervisor() || accessPolicy.isAssignee(actor, c);
        return ownsOrSupervises
                ? new ChatException(ChatErrorCode.CHAT_INVALID_STATUS)
                : new ChatException(ChatErrorCode.CHAT_FORBIDDEN);
    }

    private String normalizeReason(String reason, boolean required) {
        String value = reason == null ? null : reason.strip();
        if (!StringUtils.hasText(value)) {
            if (required) {
                throw new ChatException(ChatErrorCode.CHAT_INVALID_REQUEST, "Vui lòng nhập lý do chuyển giao");
            }
            return null;
        }
        if (value.length() > REASON_MAX_LENGTH) {
            throw new ChatException(ChatErrorCode.CHAT_INVALID_REQUEST, "Lý do tối đa " + REASON_MAX_LENGTH + " ký tự");
        }
        return value;
    }

    /** Đọc lại sau khi ghi (flush trong cùng transaction) để trả về dữ liệu đầy đủ, đúng góc nhìn. */
    private ConversationResponse getConversationAfterWrite(ChatActor actor, Long conversationId) {
        entityManager.flush();
        ChatConversation c = conversationRepository.findDetailById(conversationId).orElseThrow();
        return actor.isCustomerContext() ? toCustomerResponse(c, actor) : toSupportResponse(c, actor);
    }

    private ConversationResponse toCustomerResponse(ChatConversation c, ChatActor actor) {
        ChatConversationSupport.Extras extras = support.loadExtras(List.of(c));
        return mapper.toConversation(c, ChatViewer.customer(actor.userId()), extras.order(c), extras.product(c),
                accessPolicy.allowedActions(actor, c));
    }

    private ConversationResponse toSupportResponse(ChatConversation c, ChatActor actor) {
        ChatConversationSupport.Extras extras = support.loadExtras(List.of(c));
        return mapper.toConversation(c, ChatViewer.support(actor.userId()), extras.order(c), extras.product(c),
                accessPolicy.allowedActions(actor, c));
    }

    // ===================================================================== CURSOR

    private static String encodeCursor(LocalDateTime at, Long id) {
        String raw = at + "|" + id;
        return Base64.getUrlEncoder().withoutPadding().encodeToString(raw.getBytes(StandardCharsets.UTF_8));
    }

    private static Object[] decodeCursor(String cursor) {
        try {
            String raw = new String(Base64.getUrlDecoder().decode(cursor), StandardCharsets.UTF_8);
            int sep = raw.lastIndexOf('|');
            return new Object[]{LocalDateTime.parse(raw.substring(0, sep)), Long.parseLong(raw.substring(sep + 1))};
        } catch (IllegalArgumentException | DateTimeParseException | StringIndexOutOfBoundsException e) {
            throw new ChatException(ChatErrorCode.CHAT_INVALID_CURSOR);
        }
    }

    private static int clamp(Integer value, int defaultValue, int max) {
        int v = value == null ? defaultValue : value;
        return Math.min(Math.max(v, 1), max);
    }
}
