package com.watchstore.chat.enums;

/**
 * Vòng đời tệp đính kèm.
 * PENDING: đã upload lên Cloudinary nhưng chưa gắn vào tin nhắn (có hạn sử dụng).
 * ATTACHED: đã gắn vào tin nhắn hợp lệ — không bao giờ bị dọn dẹp tự động.
 * EXPIRED: quá hạn hoặc bị người dùng hủy; job dọn dẹp xóa tài nguyên trên Cloudinary.
 */
public enum AttachmentStatus {
    PENDING,
    ATTACHED,
    EXPIRED
}
