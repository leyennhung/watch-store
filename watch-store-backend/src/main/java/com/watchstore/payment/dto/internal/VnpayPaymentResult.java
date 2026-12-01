package com.watchstore.payment.dto.internal;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class VnpayPaymentResult {

    private final String transactionRef;
    private final String amount;
    private final String responseCode;
    private final String transactionStatus;
    private final String transactionNo;
    private final String bankCode;
    private final String bankTransactionNo;
    private final String payDate;
    private final String providerResponse;

    private final boolean successful;
    private final boolean definitiveFailure;
    private final String source;
}