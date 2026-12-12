package com.watchstore.chat.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

/**
 * Trang dữ liệu phân trang theo cursor (keyset).
 * Dùng riêng cho chat vì PageResponse hiện có là phân trang theo offset.
 */
@Getter
@AllArgsConstructor
public class CursorPageResponse<T> {
    private List<T> items;
    private String nextCursor;
    private boolean hasMore;
}
