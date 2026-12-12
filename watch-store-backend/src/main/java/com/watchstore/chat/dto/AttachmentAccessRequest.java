package com.watchstore.chat.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/** Yêu cầu cấp URL xem ảnh/video có thời hạn cho nhiều tệp cùng lúc. */
@Getter
@Setter
@NoArgsConstructor
public class AttachmentAccessRequest {

    @NotEmpty(message = "Danh sách tệp không được để trống")
    @Size(max = 50, message = "Tối đa 50 tệp mỗi lần")
    private List<Long> attachmentIds = new ArrayList<>();
}
