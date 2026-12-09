package com.watchstore.media.validation;

import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.media.enums.MediaPurpose;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.util.Set;

@Component
public class ImageValidator {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
    );

    public void validate(
            MultipartFile file,
            MediaPurpose purpose
    ) {
        // Kiểm tra file tồn tại
        if (file == null || file.isEmpty()) {
            throw new AppException(ErrorCode.INVALID_REQUEST);
        }

        // Kiểm tra dung lượng theo từng module
        if (file.getSize() > purpose.getMaxFileSize()) {
            throw new AppException(ErrorCode.FILE_TOO_LARGE);
        }

        // Kiểm tra MIME type
        String contentType = file.getContentType();

        if (!StringUtils.hasText(contentType)
                || !ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new AppException(ErrorCode.FILE_INVALID);
        }
    }
}
