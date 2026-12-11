package com.watchstore.chat.service;

import com.watchstore.chat.config.ChatProperties;
import com.watchstore.chat.dto.AttachmentAccessResponse;
import com.watchstore.chat.dto.ChatAttachmentResponse;
import com.watchstore.chat.entity.ChatAttachment;
import com.watchstore.chat.entity.ChatConversation;
import com.watchstore.chat.enums.AttachmentResourceType;
import com.watchstore.chat.enums.AttachmentStatus;
import com.watchstore.chat.exception.ChatErrorCode;
import com.watchstore.chat.exception.ChatException;
import com.watchstore.chat.mapper.ChatMapper;
import com.watchstore.chat.repository.ChatAttachmentRepository;
import com.watchstore.chat.repository.ChatConversationRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.util.StringUtils;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Vòng đời tệp đính kèm (ảnh/video) của chat.
 *
 * <p><b>Upload</b> — ba bước, KHÔNG giữ transaction/khóa DB trong lúc gọi Cloudinary:</p>
 * <ol>
 *     <li>Transaction ngắn (chỉ đọc): kiểm tra quyền gửi tin trong hội thoại, giới hạn số tệp chờ gửi.</li>
 *     <li>Ngoài transaction: đọc tệp có giới hạn dung lượng, nhận diện định dạng thực tế, upload Cloudinary,
 *         kiểm tra lại metadata Cloudinary trả về (loại, định dạng, thời lượng video).</li>
 *     <li>Transaction ngắn: kiểm tra lại quyền và lưu metadata với trạng thái PENDING (có hạn sử dụng).
 *         Nếu bước này lỗi, tài nguyên vừa upload bị xóa khỏi Cloudinary (bù trừ).</li>
 * </ol>
 *
 * <p><b>Gắn vào tin nhắn</b>: do ChatMessageService thực hiện trong transaction gửi tin (khóa dòng tệp,
 * chỉ tệp PENDING của chính người gửi, cùng hội thoại).</p>
 *
 * <p><b>Dọn dẹp</b>: tệp PENDING quá hạn hoặc bị hủy được chuyển EXPIRED rồi xóa trên Cloudinary
 * (ChatAttachmentCleanupJob). Tệp đã ATTACHED không bao giờ bị xóa tự động, kể cả khi hội thoại đóng.</p>
 */
@Slf4j
@Service
public class ChatAttachmentService {

    private static final int ACCESS_URL_REQUESTS_PER_10_SECONDS = 60;
    private static final int FILENAME_MAX_LENGTH = 200;

    private final ChatConversationRepository conversationRepository;
    private final ChatAttachmentRepository attachmentRepository;
    private final ChatAccessPolicy accessPolicy;
    private final ChatRateLimitService rateLimitService;
    private final ChatMediaInspector mediaInspector;
    private final ChatCloudinaryStorage storage;
    private final ChatMapper mapper;
    private final ChatProperties properties;
    private final TransactionTemplate transaction;
    private final TransactionTemplate readTransaction;

    public ChatAttachmentService(
            ChatConversationRepository conversationRepository,
            ChatAttachmentRepository attachmentRepository,
            ChatAccessPolicy accessPolicy,
            ChatRateLimitService rateLimitService,
            ChatMediaInspector mediaInspector,
            ChatCloudinaryStorage storage,
            ChatMapper mapper,
            ChatProperties properties,
            PlatformTransactionManager transactionManager
    ) {
        this.conversationRepository = conversationRepository;
        this.attachmentRepository = attachmentRepository;
        this.accessPolicy = accessPolicy;
        this.rateLimitService = rateLimitService;
        this.mediaInspector = mediaInspector;
        this.storage = storage;
        this.mapper = mapper;
        this.properties = properties;
        this.transaction = new TransactionTemplate(transactionManager);
        this.readTransaction = new TransactionTemplate(transactionManager);
        this.readTransaction.setReadOnly(true);
    }

    /**
     * Upload một ảnh hoặc video vào hội thoại (thân request là nội dung tệp).
     *
     * Quyền: giống quyền gửi tin nhắn trong hội thoại đó (ChatAccessPolicy.canSend).
     * Giới hạn: ảnh JPG/PNG/WEBP tối đa 5 MB; video MP4/WEBM/MOV tối đa 30 MB và 60 giây (cấu hình app.chat.attachment).
     *
     * @param declaredContentType Content-Type client gửi — chỉ dùng để đối chiếu, định dạng thật được xác định từ nội dung
     * @param originalFilename    tên tệp hiển thị (tùy chọn); không dùng để xác định định dạng
     * @return metadata tệp ở trạng thái PENDING, dùng attachmentId khi gửi tin nhắn
     */
    public ChatAttachmentResponse upload(ChatActor actor, Long conversationId, String declaredContentType,
                                         String originalFilename, long contentLength, InputStream body) {
        // 1. Kiểm tra quyền trước khi đọc nội dung tệp.
        readTransaction.executeWithoutResult(status -> {
            ChatConversation conversation = loadViewable(actor, conversationId);
            requireCanSend(actor, conversation);
            long pending = attachmentRepository.countByConversationIdAndUploadedByAndStatus(
                    conversationId, actor.userId(), AttachmentStatus.PENDING);
            if (pending >= properties.getAttachment().getMaxPendingPerConversation()) {
                throw new ChatException(ChatErrorCode.CHAT_ATTACHMENT_LIMIT,
                        "Bạn có quá nhiều tệp chưa gửi. Vui lòng gửi hoặc xóa bớt tệp đã chọn.");
            }
        });
        rateLimitService.check("upload", actor.userId(), properties.getRateLimit().getUploadsPer10Minutes(), 600);

        // 2. Đọc và kiểm tra nội dung thật của tệp (ngoài transaction).
        ChatProperties.Attachment limits = properties.getAttachment();
        long hardLimit = Math.max(limits.getImageMaxBytes(), limits.getVideoMaxBytes());
        if (contentLength > hardLimit) {
            throw new ChatException(ChatErrorCode.CHAT_FILE_TOO_LARGE, tooLargeMessage());
        }
        byte[] data = readLimited(body, hardLimit);
        if (data.length == 0) {
            throw new ChatException(ChatErrorCode.CHAT_FILE_EMPTY);
        }
        ChatMediaInspector.DetectedMedia detected = mediaInspector.detect(data)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_FILE_TYPE_NOT_ALLOWED,
                        "Chỉ hỗ trợ ảnh JPG, PNG, WEBP và video MP4, WEBM, MOV"));
        if (!mediaInspector.declaredTypeMatches(declaredContentType, detected)) {
            throw new ChatException(ChatErrorCode.CHAT_FILE_TYPE_NOT_ALLOWED, "Định dạng tệp không khớp với nội dung");
        }
        long maxBytes = detected.resourceType() == AttachmentResourceType.VIDEO ? limits.getVideoMaxBytes() : limits.getImageMaxBytes();
        if (data.length > maxBytes) {
            throw new ChatException(ChatErrorCode.CHAT_FILE_TOO_LARGE, tooLargeMessage());
        }

        // 3. Upload Cloudinary (thao tác mạng, không giữ khóa DB) và kiểm tra lại metadata trả về.
        ChatCloudinaryStorage.StoredAsset asset = storage.upload(data, detected.resourceType());
        try {
            validateStoredAsset(asset, detected);
        } catch (ChatException e) {
            storage.delete(asset.publicId(), detected.resourceType());
            throw e;
        }

        // 4. Lưu metadata. Lỗi ở bước này: xóa tài nguyên vừa upload để không để lại tệp mồ côi.
        try {
            ChatAttachment saved = transaction.execute(status -> {
                ChatConversation conversation = loadViewable(actor, conversationId);
                requireCanSend(actor, conversation);
                return attachmentRepository.save(ChatAttachment.builder()
                        .conversationId(conversationId)
                        .uploadedBy(actor.userId())
                        .resourceType(detected.resourceType())
                        .cloudinaryPublicId(asset.publicId())
                        .format(detected.format())
                        .mimeType(detected.mimeType())
                        .originalFilename(sanitizeFilename(originalFilename))
                        .sizeBytes(asset.bytes() > 0 ? asset.bytes() : data.length)
                        .width(asset.width())
                        .height(asset.height())
                        .durationSeconds(asset.durationSeconds())
                        .status(AttachmentStatus.PENDING)
                        .expiresAt(LocalDateTime.now().withNano(0).plus(limits.getPendingTtl()))
                        .build());
            });
            return mapper.toAttachment(Objects.requireNonNull(saved));
        } catch (RuntimeException e) {
            if (!storage.delete(asset.publicId(), detected.resourceType())) {
                log.warn("Không xóa được tệp chat vừa upload sau khi lưu metadata thất bại; sẽ cần dọn thủ công");
            }
            throw e;
        }
    }

    /**
     * Hủy tệp đã upload nhưng chưa gửi (chỉ người upload, chỉ khi còn PENDING).
     * Đánh dấu EXPIRED trong transaction, sau đó xóa trên Cloudinary; nếu xóa thất bại, job dọn dẹp sẽ thử lại.
     */
    public void cancel(ChatActor actor, Long attachmentId) {
        ChatAttachment attachment = transaction.execute(status -> {
            ChatAttachment a = attachmentRepository.findByIdForUpdate(attachmentId)
                    .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_ATTACHMENT_NOT_FOUND));
            if (!Objects.equals(a.getUploadedBy(), actor.userId())) {
                throw new ChatException(ChatErrorCode.CHAT_ATTACHMENT_NOT_FOUND);
            }
            if (a.getStatus() != AttachmentStatus.PENDING || a.getMessage() != null) {
                throw new ChatException(ChatErrorCode.CHAT_ATTACHMENT_UNAVAILABLE);
            }
            a.setStatus(AttachmentStatus.EXPIRED);
            return a;
        });
        deleteFromStorage(Objects.requireNonNull(attachment));
    }

    /**
     * Cấp URL xem ảnh/video có thời hạn (mặc định 10 phút) cho nhiều tệp cùng lúc.
     *
     * Kiểm tra quyền ở thời điểm yêu cầu: người không còn quyền xem hội thoại (ví dụ nhân viên đã chuyển giao)
     * nhận 404 và không lấy được URL mới. Chỉ cấp cho tệp đã gắn vào tin nhắn, hoặc tệp đang chờ gửi
     * của chính người yêu cầu. Tệp không hợp lệ bị bỏ qua (không lộ việc tồn tại).
     */
    public List<AttachmentAccessResponse> createAccessUrls(ChatActor actor, Long conversationId, List<Long> attachmentIds) {
        rateLimitService.check("access", actor.userId(), ACCESS_URL_REQUESTS_PER_10_SECONDS, 10);
        List<Long> ids = attachmentIds == null ? List.of()
                : attachmentIds.stream().filter(Objects::nonNull).distinct().limit(50).toList();
        if (ids.isEmpty()) {
            return List.of();
        }
        List<ChatAttachment> attachments = readTransaction.execute(status -> {
            loadViewable(actor, conversationId);
            return attachmentRepository.findForAccess(ids, conversationId);
        });

        Instant expiresAt = Instant.now().plus(properties.getAttachment().getAccessUrlTtl());
        List<AttachmentAccessResponse> result = new ArrayList<>();
        for (ChatAttachment a : Objects.requireNonNull(attachments)) {
            boolean attached = a.getStatus() == AttachmentStatus.ATTACHED && a.getMessage() != null;
            boolean ownPending = a.getStatus() == AttachmentStatus.PENDING && Objects.equals(a.getUploadedBy(), actor.userId());
            if (attached || ownPending) {
                result.add(new AttachmentAccessResponse(a.getId(),
                        storage.signedUrl(a.getCloudinaryPublicId(), a.getFormat(), a.getResourceType(), expiresAt),
                        expiresAt));
            }
        }
        return result;
    }

    /**
     * Dọn tệp PENDING quá hạn: đánh dấu EXPIRED có điều kiện (chỉ khi vẫn PENDING — an toàn khi chạy đồng thời
     * với việc gửi tin), sau đó xóa trên Cloudinary. Đồng thời thử xóa lại các tệp EXPIRED chưa xóa được.
     *
     * @return số tệp đã xóa khỏi Cloudinary
     */
    public int cleanupExpired(int batchSize) {
        LocalDateTime now = LocalDateTime.now().withNano(0);
        int deleted = 0;
        List<Long> expiredIds = attachmentRepository.findExpiredPendingIds(
                AttachmentStatus.PENDING, now, org.springframework.data.domain.PageRequest.of(0, batchSize));
        for (Long id : expiredIds) {
            Integer marked = transaction.execute(status ->
                    attachmentRepository.markExpiredIfPending(id, AttachmentStatus.PENDING, AttachmentStatus.EXPIRED, now));
            if (marked != null && marked == 1) {
                ChatAttachment a = attachmentRepository.findById(id).orElse(null);
                if (a != null && deleteFromStorage(a)) {
                    deleted++;
                }
            }
        }
        for (ChatAttachment a : attachmentRepository.findUndeletedExpired(
                AttachmentStatus.EXPIRED, org.springframework.data.domain.PageRequest.of(0, batchSize))) {
            if (deleteFromStorage(a)) {
                deleted++;
            }
        }
        return deleted;
    }

    private boolean deleteFromStorage(ChatAttachment attachment) {
        boolean ok = storage.delete(attachment.getCloudinaryPublicId(), attachment.getResourceType());
        if (ok) {
            transaction.executeWithoutResult(status ->
                    attachmentRepository.markCloudinaryDeleted(attachment.getId(), LocalDateTime.now().withNano(0)));
        }
        return ok;
    }

    private ChatConversation loadViewable(ChatActor actor, Long conversationId) {
        ChatConversation conversation = conversationRepository.findDetailById(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, conversation);
        return conversation;
    }

    private void requireCanSend(ChatActor actor, ChatConversation conversation) {
        if (actor.isCustomerContext() && !conversation.getStatus().isOpen()) {
            throw new ChatException(ChatErrorCode.CHAT_CONVERSATION_CLOSED);
        }
        if (!accessPolicy.canSend(actor, conversation)) {
            throw new ChatException(ChatErrorCode.CHAT_FORBIDDEN);
        }
    }

    private void validateStoredAsset(ChatCloudinaryStorage.StoredAsset asset, ChatMediaInspector.DetectedMedia detected) {
        if (!StringUtils.hasText(asset.publicId())
                || !detected.resourceType().cloudinaryResourceType().equals(asset.resourceType())) {
            throw new ChatException(ChatErrorCode.CHAT_FILE_TYPE_NOT_ALLOWED);
        }
        Set<String> allowed = detected.resourceType() == AttachmentResourceType.VIDEO
                ? Set.of("mp4", "webm", "mov")
                : Set.of("jpg", "jpeg", "png", "webp");
        if (asset.format() == null || !allowed.contains(asset.format().toLowerCase(Locale.ROOT))) {
            throw new ChatException(ChatErrorCode.CHAT_FILE_TYPE_NOT_ALLOWED);
        }
        if (detected.resourceType() == AttachmentResourceType.VIDEO) {
            BigDecimal duration = asset.durationSeconds();
            int max = properties.getAttachment().getVideoMaxDurationSeconds();
            if (duration == null || duration.compareTo(BigDecimal.valueOf(max)) > 0) {
                throw new ChatException(ChatErrorCode.CHAT_VIDEO_TOO_LONG, "Video tối đa " + max + " giây");
            }
        }
    }

    /** Đọc tối đa {@code limit} byte; vượt quá thì dừng đọc và báo lỗi (không đọc hết tệp quá lớn vào bộ nhớ). */
    private byte[] readLimited(InputStream body, long limit) {
        try (InputStream in = body; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[64 * 1024];
            long total = 0;
            int read;
            while ((read = in.read(buffer)) != -1) {
                total += read;
                if (total > limit) {
                    throw new ChatException(ChatErrorCode.CHAT_FILE_TOO_LARGE, tooLargeMessage());
                }
                out.write(buffer, 0, read);
            }
            return out.toByteArray();
        } catch (IOException e) {
            throw new ChatException(ChatErrorCode.CHAT_INVALID_REQUEST, "Không đọc được tệp tải lên");
        }
    }

    private String tooLargeMessage() {
        ChatProperties.Attachment limits = properties.getAttachment();
        return "Ảnh tối đa " + (limits.getImageMaxBytes() / (1024 * 1024)) + " MB, video tối đa "
                + (limits.getVideoMaxBytes() / (1024 * 1024)) + " MB";
    }

    private static String sanitizeFilename(String filename) {
        if (!StringUtils.hasText(filename)) {
            return null;
        }
        String cleaned = filename.replaceAll("[\\p{Cntrl}/\\\\]", "").strip();
        if (cleaned.isEmpty()) {
            return null;
        }
        return cleaned.length() > FILENAME_MAX_LENGTH ? cleaned.substring(0, FILENAME_MAX_LENGTH) : cleaned;
    }
}
