package com.watchstore.shipping.ghn.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;
// Chứa địa chỉ, dịch vụ, kích thước, khối lượng để tính phí
@Getter
@Builder
public class GhnFeeRequest {

    // Dịch vụ vận chuyển.
    @JsonProperty("service_id")
    private Integer serviceId;

    @JsonProperty("service_type_id")
    private Integer serviceTypeId;

    // Địa chỉ kho gửi hàng.
    @JsonProperty("from_district_id")
    private Integer fromDistrictId;

    @JsonProperty("from_ward_code")
    private String fromWardCode;

    // Địa chỉ khách hàng.
    @JsonProperty("to_district_id")
    private Integer toDistrictId;

    @JsonProperty("to_ward_code")
    private String toWardCode;

    // Quy cách đóng gói: gram và centimet.
    private Integer weight;
    private Integer length;
    private Integer width;
    private Integer height;

    // Giá trị khai báo hàng hóa.
    @JsonProperty("insurance_value")
    private Long insuranceValue;
}
