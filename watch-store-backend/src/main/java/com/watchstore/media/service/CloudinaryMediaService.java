package com.watchstore.media.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.media.dto.MediaUploadResponse;
import com.watchstore.media.enums.MediaPurpose;
import com.watchstore.media.validation.ImageValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CloudinaryMediaService {

    private final Cloudinary cloudinary;
    private final ImageValidator imageValidator;

    /**
     * Upload ảnh lên Cloudinary.
     * Folder được xác định theo MediaPurpose.
     */
    public MediaUploadResponse upload(
            MultipartFile file,
            MediaPurpose purpose
    ) {
        // 1. Validate file
        imageValidator.validate(file, purpose);

        // 2. Tạo tên duy nhất cho ảnh
        String publicId = UUID.randomUUID().toString();

        try {
            // 3. Upload lên Cloudinary
            Map<?, ?> result = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "folder", purpose.getFolder(),
                            "public_id", publicId,
                            "overwrite", false,
                            "resource_type", "image"
                    )
            );

            // 4. Lấy thông tin ảnh
            String secureUrl = asString(
                    result.get("secure_url")
            );

            String returnedPublicId = asString(
                    result.get("public_id")
            );

            // 5. Kiểm tra response
            if (!StringUtils.hasText(secureUrl)
                    || !StringUtils.hasText(returnedPublicId)) {

                log.error("Cloudinary returned invalid response for {}", purpose);

                throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
            }

            // 6. Trả kết quả
            return MediaUploadResponse.builder()
                    .url(secureUrl)
                    .fileName(
                            StringUtils.hasText(file.getOriginalFilename())
                                    ? file.getOriginalFilename()
                                    : returnedPublicId
                    )
                    .publicId(returnedPublicId)
                    .build();

        } catch (IOException e) {
            log.error("Cloudinary upload failed for purpose: {}", purpose, e);

            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Xóa ảnh khỏi Cloudinary.
     * Chỉ gọi sau khi đã xác minh quyền xóa
     * và ảnh không còn được tham chiếu.
     */
    public void delete(String publicId) {

        if (!StringUtils.hasText(publicId)) {
            throw new AppException(
                    ErrorCode.INVALID_REQUEST
            );
        }

        try {
            Map<?, ?> result = cloudinary.uploader().destroy(publicId, ObjectUtils.asMap("resource_type", "image", "invalidate", true));
            String status = asString(result.get("result"));
            if (!"ok".equals(status) && !"not found".equals(status)) {
                log.error("Cloudinary delete unsuccessful: {}", status);
                throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
            }

        } catch (IOException e) {
            log.error("Cloudinary delete failed for publicId: {}", publicId, e);

            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    private String asString(Object value) {
        return value == null ? null : value.toString();
    }
}