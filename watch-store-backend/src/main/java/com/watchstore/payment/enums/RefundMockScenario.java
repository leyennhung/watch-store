package com.watchstore.payment.enums;

public enum RefundMockScenario {
    SUCCESS,
    PROCESSING,
    BANK_PROCESSING,
    REJECTED,
    TIMEOUT,
    NETWORK_ERROR,
    ERROR_99,
    INVALID_SIGNATURE,
    AMOUNT_MISMATCH,
    EMPTY_RESPONSE
}