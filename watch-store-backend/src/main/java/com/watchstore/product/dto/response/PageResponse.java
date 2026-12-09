package com.watchstore.product.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class PageResponse<T> {
    List<T> data;
    int page;
    int size;
    long totalElements;
}