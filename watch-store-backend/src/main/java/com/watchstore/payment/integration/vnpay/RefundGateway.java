package com.watchstore.payment.integration.vnpay;

import com.watchstore.payment.dto.request.VnpayRefundRequest;
import com.watchstore.payment.dto.response.VnpayRefundResponse;

public interface RefundGateway {

    VnpayRefundResponse refund(VnpayRefundRequest request);
}