package com.watchstore.chat.enums;

/** Loại tài nguyên Cloudinary của tệp đính kèm. */
public enum AttachmentResourceType {
    IMAGE("image"),
    VIDEO("video");

    private final String cloudinaryResourceType;

    AttachmentResourceType(String cloudinaryResourceType) {
        this.cloudinaryResourceType = cloudinaryResourceType;
    }

    public String cloudinaryResourceType() {
        return cloudinaryResourceType;
    }
}
