package com.watchstore.chat.enums;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/**
 * Chuyển đổi trạng thái hội thoại giữa Java và cột VARCHAR.
 *
 * Bản chat cũ (commit f9632a6) dùng giá trị 'ACTIVE'. Để không phải sửa dữ liệu cũ,
 * khi đọc 'ACTIVE' được hiểu là IN_PROGRESS; giá trị không xác định được coi là WAITING.
 * Khi ghi luôn dùng tên chuẩn của enum.
 */
@Converter
public class ConversationStatusConverter implements AttributeConverter<ConversationStatus, String> {

    @Override
    public String convertToDatabaseColumn(ConversationStatus status) {
        return status == null ? null : status.name();
    }

    @Override
    public ConversationStatus convertToEntityAttribute(String value) {
        if (value == null) {
            return null;
        }
        if ("ACTIVE".equals(value)) {
            return ConversationStatus.IN_PROGRESS;
        }
        try {
            return ConversationStatus.valueOf(value);
        } catch (IllegalArgumentException e) {
            return ConversationStatus.WAITING;
        }
    }
}
