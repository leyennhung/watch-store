package com.watchstore.shipping.ghn.dto.request;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public class GhnCreateOrderRequest {

    // Thông tin thanh toán và giao hàng.
    private Integer paymentTypeId;
    private String requiredNote;
    private String note;
    private String clientOrderCode;

    // Chỉ gửi khi điểm lấy khác địa chỉ của shop.
    private String fromName;
    private String fromPhone;
    private String fromAddress;
    private String fromProvinceName;
    private String fromDistrictName;
    private String fromWardName;

    // Thông tin người nhận.
    private String toName;
    private String toPhone;
    private String toAddress;
    private String toWardCode;
    private Integer toDistrictId;

    // Dịch vụ vận chuyển.
    private Integer serviceId;
    private Integer serviceTypeId;

    // Thông tin kiện hàng.
    private Integer weight;
    private Integer length;
    private Integer width;
    private Integer height;
    private Long insuranceValue;

    // Tiền thu hộ và nội dung hàng hóa.
    private Long codAmount;
    private String content;
    private List<GhnOrderItemRequest> items;
}
