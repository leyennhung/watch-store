package com.watchstore.payment.service;

import com.watchstore.payment.config.VnpayProperties;
import com.watchstore.payment.dto.request.VnpayRefundRequest;
import com.watchstore.payment.dto.response.PaymentRefundResponse;
import com.watchstore.payment.dto.response.RefundSubmission;
import com.watchstore.payment.dto.response.VnpayRefundResponse;
import com.watchstore.payment.enums.PaymentRefundStatus;
import com.watchstore.payment.integration.vnpay.RefundGateway;
import com.watchstore.payment.integration.vnpay.VnpaySignatureUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.ResourceAccessException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentRefundServiceTest {

    private static final String REF = "TEST_TRANSACTION_REF";
    private static final String REQUEST_ID = "TEST_REFUND_REQUEST";
    private static final String SECRET = "test-secret";
    private static final UUID ACTOR = UUID.randomUUID();
    private static final BigDecimal AMOUNT = new BigDecimal("4274900.00");

    @Mock
    private PaymentRefundTransactionService transactions;

    @Mock
    private VnpayProperties properties;

    @Mock
    private RefundGateway client;

    @InjectMocks
    private PaymentRefundService service;

    @BeforeEach
    void setUp() {
        lenient().when(properties.getTmnCode()).thenReturn("TESTCODE");
        lenient().when(properties.getSecretKey()).thenReturn(SECRET);
        lenient().when(properties.getVersion()).thenReturn("2.1.0");
        lenient().when(properties.getQueryIpAddress()).thenReturn("127.0.0.1");
        lenient().when(properties.getVnpApiUrl()).thenReturn("https://example.test");
    }

    private void prepareSubmission() {
        when(transactions.prepareRefund(REF, ACTOR, true))
                .thenReturn(RefundSubmission.builder()
                        .requestId(REQUEST_ID)
                        .transactionRef(REF)
                        .originalTransactionNo("123456789")
                        .originalTransactionDate("20261207020000")
                        .amount(AMOUNT)
                        .submittedAt(LocalDateTime.of(2026, 12, 7, 3, 0))
                        .shouldSubmit(true)
                        .build());
    }

    private VnpayRefundResponse mockResponse(
            VnpayRefundRequest request, String code, String status) {

        var response = mock(VnpayRefundResponse.class);

        when(response.getSecureHash()).thenReturn("test-signature");
        when(response.getResponseCode()).thenReturn(code);
        when(response.getTransactionStatus()).thenReturn(status);
        when(response.getCommand()).thenReturn(request.getCommand());
        when(response.getTmnCode()).thenReturn(request.getTmnCode());
        when(response.getTransactionRef()).thenReturn(request.getTransactionRef());
        when(response.getTransactionType()).thenReturn(request.getTransactionType());
        when(response.getOrderInfo()).thenReturn(request.getOrderInfo());
        when(response.getAmount()).thenReturn(request.getAmount());
        when(response.getTransactionNo()).thenReturn("987654321");

        return response;
    }

    @ParameterizedTest
    @CsvSource({
            "00,00,SUCCEEDED",
            "00,05,PROCESSING",
            "00,06,PROCESSING",
            "00,09,REJECTED",
            "99,00,REQUIRES_REVIEW",
            "00,99,REQUIRES_REVIEW"
    })
    void shouldResolveVerifiedResponse(
            String code, String transactionStatus, PaymentRefundStatus expected) {

        prepareSubmission();

        when(client.refund(any())).thenAnswer(invocation ->
                mockResponse(invocation.getArgument(0), code, transactionStatus));

        var result = PaymentRefundResponse.builder().status(expected).build();

        when(transactions.finishRefund(
                REF, REQUEST_ID, expected, code,
                transactionStatus, "987654321", null))
                .thenReturn(result);

        try (var signature = mockStatic(VnpaySignatureUtils.class)) {

            signature.when(() -> VnpaySignatureUtils.verifyRefundResponse(
                    eq(SECRET), any(VnpayRefundResponse.class))).thenReturn(true);

            assertEquals(expected, service.refund(REF, ACTOR).getStatus());
        }

        verify(client).refund(argThat(request ->
                "427490000".equals(request.getAmount())));
    }

    @Test
    void shouldRequireReviewWhenSignatureMissing() {

        prepareSubmission();

        var response = mock(VnpayRefundResponse.class);
        when(response.getResponseCode()).thenReturn("99");
        when(client.refund(any())).thenReturn(response);

        assertRequiresReview("99", "MISSING_SIGNATURE");
    }

    @Test
    void shouldRequireReviewWhenSignatureInvalid() {

        prepareSubmission();

        var response = mock(VnpayRefundResponse.class);
        when(response.getResponseCode()).thenReturn("00");
        when(response.getSecureHash()).thenReturn("invalid-signature");
        when(client.refund(any())).thenReturn(response);

        try (var signature = mockStatic(VnpaySignatureUtils.class)) {

            signature.when(() -> VnpaySignatureUtils.verifyRefundResponse(
                    SECRET, response)).thenReturn(false);

            assertRequiresReview("00", "INVALID_SIGNATURE");
        }
    }

    @Test
    void shouldRequireReviewWhenAmountMismatch() {

        prepareSubmission();

        when(client.refund(any())).thenAnswer(invocation -> {
            VnpayRefundRequest request = invocation.getArgument(0);
            var response = mock(VnpayRefundResponse.class);

            when(response.getResponseCode()).thenReturn("00");
            when(response.getSecureHash()).thenReturn("test-signature");
            when(response.getCommand()).thenReturn(request.getCommand());
            when(response.getTmnCode()).thenReturn(request.getTmnCode());
            when(response.getTransactionRef()).thenReturn(request.getTransactionRef());
            when(response.getAmount()).thenReturn("10000");

            return response;
        });

        try (var signature = mockStatic(VnpaySignatureUtils.class)) {

            signature.when(() -> VnpaySignatureUtils.verifyRefundResponse(
                    eq(SECRET), any(VnpayRefundResponse.class))).thenReturn(true);

            assertRequiresReview("00", "AMOUNT_MISMATCH");
        }
    }

    @Test
    void shouldRequireReviewWhenTimeout() {

        prepareSubmission();

        when(client.refund(any()))
                .thenThrow(new ResourceAccessException("Read timed out"));

        assertRequiresReview(null, "VNPAY_REQUEST_FAILED");
    }

    @Test
    void shouldRequireReviewWhenResponseEmpty() {

        prepareSubmission();
        when(client.refund(any())).thenReturn(null);

        assertRequiresReview(null, "EMPTY_RESPONSE");
    }

    @Test
    void shouldReturnExistingRefundWithoutResubmitting() {

        var existing = PaymentRefundResponse.builder()
                .requestId(REQUEST_ID)
                .status(PaymentRefundStatus.REQUIRES_REVIEW)
                .build();

        when(transactions.prepareRefund(REF, ACTOR, true))
                .thenReturn(RefundSubmission.builder()
                        .shouldSubmit(false)
                        .response(existing)
                        .build());

        assertSame(existing, service.refund(REF, ACTOR));

        verifyNoInteractions(client);
    }

    @Test
    void shouldReturnExistingRefundEvenWhenConfigurationMissing() {

        when(properties.getTmnCode()).thenReturn(null);

        var existing = PaymentRefundResponse.builder()
                .requestId(REQUEST_ID)
                .status(PaymentRefundStatus.SUCCEEDED)
                .build();

        when(transactions.prepareRefund(REF, ACTOR, false))
                .thenReturn(RefundSubmission.builder()
                        .shouldSubmit(false)
                        .response(existing)
                        .build());

        assertSame(existing, service.refund(REF, ACTOR));

        verifyNoInteractions(client);
    }

    private void assertRequiresReview(String code, String message) {

        var result = PaymentRefundResponse.builder()
                .status(PaymentRefundStatus.REQUIRES_REVIEW)
                .providerMessage(message)
                .build();

        when(transactions.finishRefund(
                REF, REQUEST_ID, PaymentRefundStatus.REQUIRES_REVIEW,
                code, null, null, message)).thenReturn(result);

        var actual = service.refund(REF, ACTOR);

        assertEquals(PaymentRefundStatus.REQUIRES_REVIEW, actual.getStatus());
        assertEquals(message, actual.getProviderMessage());

        verify(transactions).finishRefund(
                REF, REQUEST_ID, PaymentRefundStatus.REQUIRES_REVIEW,
                code, null, null, message);
    }
}