package com.watchstore.chat.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.watchstore.chat.enums.AttachmentResourceType;
import com.watchstore.chat.enums.AttachmentStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

/**
 * Metadata tệp đính kèm. KHÔNG chứa URL: frontend gọi API access-urls để lấy URL có thời hạn
 * sau khi backend đã kiểm tra quyền.
 */
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChatAttachmentResponse {
    private Long id;
    private AttachmentResourceType resourceType;
    private String format;
    private String mimeType;
    private String originalFilename;
    private long sizeBytes;
    private Integer width;
    private Integer height;
    private BigDecimal durationSeconds;
    private AttachmentStatus status;
}
