package com.watchstore.chat.service;

import com.watchstore.chat.enums.AttachmentResourceType;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Optional;

/**
 * Nhận diện định dạng THỰC TẾ của tệp dựa trên chữ ký byte đầu tệp (magic bytes),
 * không tin tên tệp, phần mở rộng hay Content-Type do client gửi.
 * Chỉ chấp nhận JPEG, PNG, WEBP (ảnh) và MP4, MOV, WEBM (video); SVG/HTML/script/tệp thực thi đều bị từ chối.
 */
@Component
public class ChatMediaInspector {

    /** Kết quả nhận diện: loại tài nguyên, định dạng chuẩn (theo Cloudinary) và MIME lưu vào DB. */
    public record DetectedMedia(AttachmentResourceType resourceType, String format, String mimeType) {
    }

    public Optional<DetectedMedia> detect(byte[] data) {
        if (data == null || data.length < 12) {
            return Optional.empty();
        }
        if (startsWith(data, 0, 0xFF, 0xD8, 0xFF)) {
            return Optional.of(new DetectedMedia(AttachmentResourceType.IMAGE, "jpg", "image/jpeg"));
        }
        if (startsWith(data, 0, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A)) {
            return Optional.of(new DetectedMedia(AttachmentResourceType.IMAGE, "png", "image/png"));
        }
        if (ascii(data, 0, 4).equals("RIFF") && ascii(data, 8, 4).equals("WEBP")) {
            return Optional.of(new DetectedMedia(AttachmentResourceType.IMAGE, "webp", "image/webp"));
        }
        if (ascii(data, 4, 4).equals("ftyp")) {
            String brand = ascii(data, 8, 4);
            return Optional.of(brand.startsWith("qt")
                    ? new DetectedMedia(AttachmentResourceType.VIDEO, "mov", "video/quicktime")
                    : new DetectedMedia(AttachmentResourceType.VIDEO, "mp4", "video/mp4"));
        }
        if (startsWith(data, 0, 0x1A, 0x45, 0xDF, 0xA3) && containsAscii(data, "webm", 64)) {
            return Optional.of(new DetectedMedia(AttachmentResourceType.VIDEO, "webm", "video/webm"));
        }
        return Optional.empty();
    }

    /** Content-Type khai báo phải cùng nhóm (image/* hoặc video/*) với định dạng thực tế. */
    public boolean declaredTypeMatches(String declaredContentType, DetectedMedia detected) {
        if (declaredContentType == null) {
            return false;
        }
        String declared = declaredContentType.toLowerCase(Locale.ROOT);
        return detected.resourceType() == AttachmentResourceType.IMAGE
                ? declared.startsWith("image/") && !declared.contains("svg")
                : declared.startsWith("video/");
    }

    private static boolean startsWith(byte[] data, int offset, int... signature) {
        if (data.length < offset + signature.length) {
            return false;
        }
        for (int i = 0; i < signature.length; i++) {
            if ((data[offset + i] & 0xFF) != signature[i]) {
                return false;
            }
        }
        return true;
    }

    private static String ascii(byte[] data, int offset, int length) {
        if (data.length < offset + length) {
            return "";
        }
        return new String(data, offset, length, StandardCharsets.US_ASCII);
    }

    private static boolean containsAscii(byte[] data, String needle, int limit) {
        String head = new String(data, 0, Math.min(limit, data.length), StandardCharsets.US_ASCII);
        return head.contains(needle);
    }
}
