package com.watchstore.media.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum MediaPurpose {
    PRODUCT("watch/products", 10 * 1024 * 1024L),
    CHAT("watch/chat", 5 * 1024 * 1024L),
    BRAND("watch/brand", 5 * 1024 * 1024L),
    COLLECTION("watch/collection", 10 * 1024 * 1024L),
    USER("watch/user", 5 * 1024 * 1024L),
    CATEGORY("watch/category", 5 * 1024 * 1024L),
    MOVEMENT("watch/movements", 5 * 1024 * 1024L);
    private final String folder;
    private final long maxFileSize;
}
