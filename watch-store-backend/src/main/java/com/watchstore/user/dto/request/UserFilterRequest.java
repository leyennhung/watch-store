package com.watchstore.user.dto.request;

import com.watchstore.user.entity.UserStatus;
import lombok.Data;

@Data
public class UserFilterRequest {
    private String keyword;
    private UserStatus status;
    private int page = 0;
    private int size = 10;
    private String sort = "desc";
}
