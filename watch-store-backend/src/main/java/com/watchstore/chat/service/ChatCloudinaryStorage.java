package com.watchstore.chat.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.watchstore.chat.config.ChatProperties;
import com.watchstore.chat.enums.AttachmentResourceType;
import com.watchstore.chat.exception.ChatErrorCode;
import com.watchstore.chat.exception.ChatException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

/**
 * Lưu trữ tệp chat trên Cloudinary, dùng lại bean Cloudinary hiện có (CloudinaryConfig) —
 * không tạo cấu hình/tài khoản thứ hai, không đổi CloudinaryMediaService của các module khác.
 *
 * Tệp chat là dữ liệu riêng tư nên được upload với delivery type "authenticated":
 * cả bản gốc và bản biến đổi đều cần chữ ký mới truy cập được. Khi xem, backend cấp
 * private download URL có thời hạn (expires_at) sau khi đã kiểm tra quyền.
 * public_id là UUID ngẫu nhiên, không chứa thông tin người dùng.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ChatCloudinaryStorage {

    private static final String DELIVERY_TYPE = "authenticated";

    private final Cloudinary cloudinary;
    private final ChatProperties properties;

    /** Metadata Cloudinary trả về sau khi upload (dùng để kiểm tra lại định dạng, kích thước, thời lượng). */
    public record StoredAsset(
            String publicId,
            String resourceType,
            String format,
            long bytes,
            Integer width,
            Integer height,
            BigDecimal durationSeconds
    ) {
    }

    /**
     * Upload lên Cloudinary. Gọi NGOÀI transaction DB (là thao tác mạng).
     *
     * @throws ChatException CHAT_STORAGE_UNAVAILABLE nếu Cloudinary lỗi (không trả chi tiết nội bộ ra client)
     */
    public StoredAsset upload(byte[] data, AttachmentResourceType resourceType) {
        String folder = resourceType == AttachmentResourceType.VIDEO
                ? properties.getAttachment().getVideoFolder()
                : properties.getAttachment().getImageFolder();
        try {
            Map<?, ?> result = cloudinary.uploader().upload(data, ObjectUtils.asMap(
                    "folder", folder,
                    "public_id", UUID.randomUUID().toString(),
                    "resource_type", resourceType.cloudinaryResourceType(),
                    "type", DELIVERY_TYPE,
                    "overwrite", false,
                    "unique_filename", false,
                    "use_filename", false
            ));
            return new StoredAsset(
                    asString(result.get("public_id")),
                    asString(result.get("resource_type")),
                    asString(result.get("format")),
                    asLong(result.get("bytes")),
                    asInteger(result.get("width")),
                    asInteger(result.get("height")),
                    asDecimal(result.get("duration"))
            );
        } catch (Exception e) {
            log.error("Upload tệp chat lên Cloudinary thất bại ({}): {}", resourceType, e.getClass().getSimpleName());
            throw new ChatException(ChatErrorCode.CHAT_STORAGE_UNAVAILABLE);
        }
    }

    /**
     * Xóa tài nguyên chat trên Cloudinary. Chỉ dùng cho tệp của module chat (folder watch/chat/...).
     *
     * @return true nếu đã xóa hoặc tài nguyên không còn tồn tại
     */
    public boolean delete(String publicId, AttachmentResourceType resourceType) {
        try {
            Map<?, ?> result = cloudinary.uploader().destroy(publicId, ObjectUtils.asMap(
                    "resource_type", resourceType.cloudinaryResourceType(),
                    "type", DELIVERY_TYPE,
                    "invalidate", true
            ));
            String status = asString(result.get("result"));
            return "ok".equals(status) || "not found".equals(status);
        } catch (Exception e) {
            log.warn("Xóa tệp chat trên Cloudinary thất bại: {}", e.getClass().getSimpleName());
            return false;
        }
    }

    /**
     * URL tải có chữ ký và thời hạn (private download URL). Được ký cục bộ, không gọi mạng.
     * Không bao giờ chứa API secret.
     */
    public String signedUrl(String publicId, String format, AttachmentResourceType resourceType, Instant expiresAt) {
        try {
            return cloudinary.privateDownload(publicId, format, ObjectUtils.asMap(
                    "resource_type", resourceType.cloudinaryResourceType(),
                    "type", DELIVERY_TYPE,
                    "expires_at", expiresAt.getEpochSecond()
            ));
        } catch (Exception e) {
            log.error("Không tạo được URL truy cập tệp chat: {}", e.getClass().getSimpleName());
            throw new ChatException(ChatErrorCode.CHAT_STORAGE_UNAVAILABLE);
        }
    }

    private static String asString(Object value) {
        return value == null ? null : value.toString();
    }

    private static long asLong(Object value) {
        return value instanceof Number n ? n.longValue() : 0L;
    }

    private static Integer asInteger(Object value) {
        return value instanceof Number n ? n.intValue() : null;
    }

    private static BigDecimal asDecimal(Object value) {
        return value instanceof Number n ? BigDecimal.valueOf(n.doubleValue()) : null;
    }
}
