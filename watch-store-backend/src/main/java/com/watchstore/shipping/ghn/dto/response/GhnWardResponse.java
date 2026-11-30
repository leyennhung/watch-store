package com.watchstore.shipping.ghn.dto.response;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class GhnWardResponse {

    @JsonAlias("WardCode")
    private String wardCode;

    @JsonAlias("DistrictID")
    private Integer districtId;

    @JsonAlias("WardName")
    private String wardName;

    @JsonAlias("IsEnable")
    private Integer isEnable;

    @JsonAlias("Status")
    private Integer status;

    @JsonAlias("SupportType")
    private Integer supportType;
}
