package com.watchstore.order.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class OrderRecipientResponse {

    private String fullName;
    private String phone;
    private String email;

    private Integer provinceId;
    private Integer districtId;
    private String wardCode;

    private String provinceName;
    private String districtName;
    private String wardName;
    private String addressDetail;
    private String fullAddress;
}