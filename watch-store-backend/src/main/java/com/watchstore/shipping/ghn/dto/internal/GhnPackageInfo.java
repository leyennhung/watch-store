package com.watchstore.shipping.ghn.dto.internal;

import lombok.Builder;
import lombok.Getter;
//đại diện cho một kiện hàng đã được tính toán quy cách đóng gói.
@Getter
@Builder
public class GhnPackageInfo {

    private Integer weight;
    private Integer length;
    private Integer width;
    private Integer height;
    private Long insuranceValue;
}