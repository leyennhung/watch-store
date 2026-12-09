package com.watchstore.media.dto;

import lombok.*;

@Getter
@Builder
public class MediaUploadResponse {
    private String url;
    private String fileName;
    private String publicId;
}
