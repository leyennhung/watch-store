package com.watchstore.shipping.ghn.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class GhnResponse<T> {

    private Integer code;
    private String message;
    private T data;
}
