package com.watchstore.chat.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.Instant;

@Getter
@AllArgsConstructor
public class AttachmentAccessResponse {
    private Long attachmentId;
    private String url;
    private Instant expiresAt;
}
