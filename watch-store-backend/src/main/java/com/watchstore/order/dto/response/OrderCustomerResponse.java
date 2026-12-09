package com.watchstore.order.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.UUID;

@Data
@Builder
public class OrderCustomerResponse {

    private UUID userId;
    private String fullName;
    private String email;
}