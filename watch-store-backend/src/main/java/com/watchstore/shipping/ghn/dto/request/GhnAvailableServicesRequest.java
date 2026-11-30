package com.watchstore.shipping.ghn.dto.request;

// Request lấy danh sách dịch vụ vận chuyển từ kho gửi đến địa chỉ người nhận.
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class GhnAvailableServicesRequest {

    @JsonProperty("shop_id")
    private Integer shopId;

    @JsonProperty("from_district")
    private Integer fromDistrict;

    @JsonProperty("to_district")
    private Integer toDistrict;
}