// package com.watchstore.payment.integration.vnpay;

// import com.watchstore.payment.config.RefundMockProperties;
// import com.watchstore.payment.config.VnpayProperties;
// import com.watchstore.payment.dto.request.VnpayRefundRequest;
// import com.watchstore.payment.enums.RefundMockScenario;
// import org.junit.jupiter.api.BeforeEach;
// import org.junit.jupiter.api.Test;
// import org.junit.jupiter.params.ParameterizedTest;
// import org.junit.jupiter.params.provider.CsvSource;
// import org.junit.jupiter.params.provider.EnumSource;
// import org.springframework.web.client.ResourceAccessException;

// import java.net.ConnectException;
// import java.net.SocketTimeoutException;

// import static org.junit.jupiter.api.Assertions.*;
// import static org.mockito.Mockito.*;

// class MockVnpayRefundClientTest {

//     private static final String SECRET = "test-refund-secret";

//     private RefundMockProperties mockProperties;
//     private MockVnpayRefundClient client;
//     private VnpayRefundRequest request;

//     @BeforeEach
//     void setUp() {
//         mockProperties = new RefundMockProperties();

//         var properties = mock(VnpayProperties.class);
//         when(properties.getSecretKey()).thenReturn(SECRET);

//         client = new MockVnpayRefundClient(mockProperties, properties);

//         request = VnpayRefundRequest.builder()
//                 .requestId("REFUND001")
//                 .version("2.1.0")
//                 .tmnCode("TESTCODE")
//                 .transactionRef("TXN001")
//                 .amount("427490000")
//                 .originalTransactionNo("123456789")
//                 .originalTransactionDate("20261207020000")
//                 .createBy("ADMIN001")
//                 .createDate("20261207030000")
//                 .ipAddress("127.0.0.1")
//                 .orderInfo("Hoan tien REFUND001")
//                 .build();
//     }

//     @ParameterizedTest
//     @CsvSource({
//             "SUCCESS,00",
//             "PROCESSING,05",
//             "BANK_PROCESSING,06",
//             "REJECTED,09"
//     })
//     void shouldReturnValidSignedResponse(
//             RefundMockScenario scenario, String transactionStatus) {

//         mockProperties.setScenario(scenario);

//         var response = client.refund(request);

//         assertNotNull(response);
//         assertEquals("00", response.getResponseCode());
//         assertEquals(transactionStatus, response.getTransactionStatus());
//         assertEquals(request.getCommand(), response.getCommand());
//         assertEquals(request.getTmnCode(), response.getTmnCode());
//         assertEquals(request.getTransactionRef(), response.getTransactionRef());
//         assertEquals(request.getAmount(), response.getAmount());
//         assertEquals(request.getTransactionType(), response.getTransactionType());
//         assertEquals(request.getOrderInfo(), response.getOrderInfo());

//         assertTrue(response.getTransactionNo().matches("[0-9]{1,15}"));
//         assertTrue(VnpaySignatureUtils.verifyRefundResponse(SECRET, response));
//     }

//     @ParameterizedTest
//     @EnumSource(value = RefundMockScenario.class,
//             names = {"TIMEOUT", "NETWORK_ERROR"})
//     void shouldSimulateRequestFailure(RefundMockScenario scenario) {
//         mockProperties.setScenario(scenario);

//         var exception = assertThrows(
//                 ResourceAccessException.class, () -> client.refund(request));

//         if (scenario == RefundMockScenario.TIMEOUT) {
//             assertInstanceOf(SocketTimeoutException.class, exception.getCause());
//         } else {
//             assertInstanceOf(ConnectException.class, exception.getCause());
//         }
//     }

//     @Test
//     void shouldReturnError99WithoutSignature() {
//         mockProperties.setScenario(RefundMockScenario.ERROR_99);

//         var response = client.refund(request);

//         assertEquals("99", response.getResponseCode());
//         assertNull(response.getSecureHash());
//         assertFalse(VnpaySignatureUtils.verifyRefundResponse(SECRET, response));
//     }

//     @Test
//     void shouldReturnInvalidSignature() {
//         mockProperties.setScenario(RefundMockScenario.INVALID_SIGNATURE);

//         var response = client.refund(request);

//         assertEquals("00", response.getResponseCode());
//         assertEquals("00", response.getTransactionStatus());
//         assertNotNull(response.getSecureHash());
//         assertFalse(VnpaySignatureUtils.verifyRefundResponse(SECRET, response));
//     }

//     @Test
//     void shouldReturnSignedResponseWithWrongAmount() {
//         mockProperties.setScenario(RefundMockScenario.AMOUNT_MISMATCH);

//         var response = client.refund(request);

//         assertEquals("427490100", response.getAmount());
//         assertNotEquals(request.getAmount(), response.getAmount());
//         assertTrue(VnpaySignatureUtils.verifyRefundResponse(SECRET, response));
//     }

//     @Test
//     void shouldReturnEmptyResponse() {
//         mockProperties.setScenario(RefundMockScenario.EMPTY_RESPONSE);

//         assertNull(client.refund(request));
//     }
// }