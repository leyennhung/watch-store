package com.watchstore.payment.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder(toBuilder = true)
public class VnpayRefundRequest {

    @JsonProperty("vnp_RequestId")
    private String requestId;

    @JsonProperty("vnp_Version")
    private String version;

    @Builder.Default
    @JsonProperty("vnp_Command")
    private String command = "refund";

    @JsonProperty("vnp_TmnCode")
    private String tmnCode;

    @Builder.Default
    @JsonProperty("vnp_TransactionType")
    private String transactionType = "02";

    @JsonProperty("vnp_TxnRef")
    private String transactionRef;

    @JsonProperty("vnp_Amount")
    private String amount;

    @JsonProperty("vnp_TransactionNo")
    private String originalTransactionNo;

    @JsonProperty("vnp_TransactionDate")
    private String originalTransactionDate;

    @JsonProperty("vnp_CreateBy")
    private String createBy;

    @JsonProperty("vnp_CreateDate")
    private String createDate;

    @JsonProperty("vnp_IpAddr")
    private String ipAddress;

    @JsonProperty("vnp_OrderInfo")
    private String orderInfo;

    @JsonProperty("vnp_SecureHash")
    private String secureHash;
}