// package com.watchstore.payment.integration.vnpay;

// import com.watchstore.payment.dto.response.VnpayRefundResponse;
// import org.junit.jupiter.api.Test;

// import static org.junit.jupiter.api.Assertions.*;
// import static org.mockito.Mockito.*;

// class VnpaySignatureUtilsTest {

//     private static final String SECRET = "test-refund-secret";

//     private VnpayRefundResponse createResponse() {
//         var response = mock(VnpayRefundResponse.class);

//         when(response.getResponseId()).thenReturn("RESPONSE01");
//         when(response.getCommand()).thenReturn("refund");
//         when(response.getResponseCode()).thenReturn("00");
//         when(response.getMessage()).thenReturn("Success");
//         when(response.getTmnCode()).thenReturn("TESTCODE");
//         when(response.getTransactionRef()).thenReturn("TXN001");
//         when(response.getAmount()).thenReturn("427490000");
//         when(response.getBankCode()).thenReturn("NCB");
//         when(response.getPayDate()).thenReturn("20261207030000");
//         when(response.getTransactionNo()).thenReturn("123456789");
//         when(response.getTransactionType()).thenReturn("02");
//         when(response.getTransactionStatus()).thenReturn("00");
//         when(response.getOrderInfo()).thenReturn("Hoan tien TEST01");

//         return response;
//     }

//     private void signResponse(VnpayRefundResponse response) {
//         String data = VnpaySignatureUtils.buildRefundResponseData(response);
//         when(response.getSecureHash())
//                 .thenReturn(VnpaySignatureUtils.sign(SECRET, data));
//     }

//     @Test
//     void shouldBuildRefundResponseDataInCorrectOrder() {
//         var response = createResponse();

//         String expected = "RESPONSE01|refund|00|Success|TESTCODE|" +
//                 "TXN001|427490000|NCB|20261207030000|123456789|" +
//                 "02|00|Hoan tien TEST01";

//         assertEquals(expected,
//                 VnpaySignatureUtils.buildRefundResponseData(response));
//     }

//     @Test
//     void shouldVerifyValidSignature() {
//         var response = createResponse();
//         signResponse(response);

//         assertTrue(VnpaySignatureUtils.verifyRefundResponse(SECRET, response));
//     }

//     @Test
//     void shouldRejectInvalidSignature() {
//         var response = createResponse();
//         when(response.getSecureHash()).thenReturn("0".repeat(128));

//         assertFalse(VnpaySignatureUtils.verifyRefundResponse(SECRET, response));
//     }

//     @Test
//     void shouldRejectMissingSignature() {
//         var response = createResponse();

//         assertFalse(VnpaySignatureUtils.verifyRefundResponse(SECRET, response));
//     }

//     @Test
//     void shouldRejectWrongSecret() {
//         var response = createResponse();
//         signResponse(response);

//         assertFalse(VnpaySignatureUtils.verifyRefundResponse(
//                 "wrong-secret", response));
//     }

//     @Test
//     void shouldRejectModifiedAmount() {
//         var response = createResponse();
//         signResponse(response);

//         when(response.getAmount()).thenReturn("100000");

//         assertFalse(VnpaySignatureUtils.verifyRefundResponse(SECRET, response));
//     }

//     @Test
//     void shouldRejectModifiedTransactionStatus() {
//         var response = createResponse();
//         signResponse(response);

//         when(response.getTransactionStatus()).thenReturn("09");

//         assertFalse(VnpaySignatureUtils.verifyRefundResponse(SECRET, response));
//     }

//     @Test
//     void shouldRejectNullResponse() {
//         assertFalse(VnpaySignatureUtils.verifyRefundResponse(SECRET, null));
//     }

//     @Test
//     void shouldGenerateSha512Signature() {
//         String signature = VnpaySignatureUtils.sign(
//                 "key", "The quick brown fox jumps over the lazy dog");

//         String expected =
//                 "b42af09057bac1e2d41708e48a902e09" +
//                         "b5ff7f12ab428a4fe86653c73dd248fb" +
//                         "82f948a549f7b791a5b41915ee4d1ec3" +
//                         "935357e4e2317250d0372afa2ebeeb3a";

//         assertEquals(expected, signature);
//     }
// }