package com.watchstore.shipping.ghn.dto.response;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class GhnDistrictResponse {

    @JsonAlias("DistrictID")
    private Integer districtId;

    @JsonAlias("ProvinceID")
    private Integer provinceId;

    @JsonAlias("DistrictName")
    private String districtName;

    @JsonAlias("IsEnable")
    private Integer isEnable;

    @JsonAlias("Status")
    private Integer status;

    @JsonAlias("SupportType")
    private Integer supportType;
}