package com.watchstore.shipping.ghn.dto.response;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
//1 dịch vụ vận chuyển
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class GhnServiceResponse {

    @JsonAlias("service_id")
    private Integer serviceId;

    @JsonAlias("short_name")
    private String shortName;

    @JsonAlias("service_type_id")
    private Integer serviceTypeId;
}