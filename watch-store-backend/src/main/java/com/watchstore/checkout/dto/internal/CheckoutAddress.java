package com.watchstore.checkout.dto.internal;

import lombok.*;
//snapshot địa chỉ dùng để tính phí GHN và kiểm tra địa chỉ khi tạo đơn.
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutAddress {
    private String recipientName;
    private String recipientPhone;
    private String recipientEmail;

    private Integer provinceId;
    private Integer districtId;
    private String wardCode;

    private String provinceName;
    private String districtName;
    private String wardName;
    private String addressDetail;
}