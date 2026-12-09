package com.watchstore.shipping.ghn.client;
// class trung tâm thực hiện HTTP request đến GHN.
import com.watchstore.shipping.ghn.config.GhnProperties;
import com.watchstore.shipping.ghn.dto.request.GhnAvailableServicesRequest;
import com.watchstore.shipping.ghn.dto.request.GhnFeeRequest;
import com.watchstore.shipping.ghn.dto.response.*;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;
import com.watchstore.shipping.ghn.dto.request.*;
import com.watchstore.shipping.ghn.exception.GhnOperationException;
import java.util.List;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import com.watchstore.shipping.ghn.exception.GhnLookupException;
import org.springframework.web.client.RestClientResponseException;
import java.util.function.Supplier;
import java.util.Objects;

@Component
@Slf4j
public class GhnClient {

    private final RestClient restClient;
    private final GhnProperties properties;

    public GhnClient(@Qualifier("ghnRestClient") RestClient restClient, GhnProperties properties) {
        this.restClient = restClient;
        this.properties = properties;
    }

    // ADDRESS API

    // Lấy danh sách tỉnh/thành phố.
    public List<GhnProvinceResponse> getProvinces() {
        return execute(() -> restClient.get()
                .uri("/master-data/province")
                .retrieve()
                .body(new ParameterizedTypeReference<GhnResponse<List<GhnProvinceResponse>>>() {}));
    }

    // Lấy danh sách quận/huyện thuộc tỉnh/thành phố.
    public List<GhnDistrictResponse> getDistricts(Integer provinceId) {
        return execute(() -> restClient.get()
                .uri(builder -> builder.path("/master-data/district")
                        .queryParam("province_id", provinceId).build())
                .retrieve()
                .body(new ParameterizedTypeReference<GhnResponse<List<GhnDistrictResponse>>>() {}));
    }

    // Lấy danh sách phường/xã thuộc quận/huyện.
    public List<GhnWardResponse> getWards(Integer districtId) {
        return execute(() -> restClient.get()
                .uri(builder -> builder.path("/master-data/ward")
                        .queryParam("district_id", districtId).build())
                .retrieve()
                .body(new ParameterizedTypeReference<GhnResponse<List<GhnWardResponse>>>() {}));
    }

    // SHIPPING API

    // Lấy các dịch vụ vận chuyển khả dụng giữa kho gửi và nơi nhận.
    public List<GhnServiceResponse> getAvailableServices(GhnAvailableServicesRequest request) {
        return execute(() -> restClient.post()
                .uri("/v2/shipping-order/available-services")
//                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(new ParameterizedTypeReference<GhnResponse<List<GhnServiceResponse>>>() {}));
    }

    // Tính phí vận chuyển theo dịch vụ được chọn.
    public GhnFeeResponse calculateFee(GhnFeeRequest request) {
        return execute(() -> restClient.post()
                .uri("/v2/shipping-order/fee")
                .header("ShopId", String.valueOf(properties.getShopId()))
//                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(new ParameterizedTypeReference<GhnResponse<GhnFeeResponse>>() {}));
    }

    // Tạo vận đơn GHN.
    public GhnCreateOrderResponse createOrder(GhnCreateOrderRequest request) {
        return executeOperation(() -> restClient.post()
                .uri("/v2/shipping-order/create")
                .header("ShopId", String.valueOf(properties.getShopId()))
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(new ParameterizedTypeReference<GhnResponse<GhnCreateOrderResponse>>() {}), request);
    }

    // Tra cứu vận đơn theo mã GHN.
    public GhnOrderDetailResponse getOrderDetail(String orderCode) {
        return executeLookup(() -> restClient.post()
                .uri("/v2/shipping-order/detail")
                .header("ShopId", String.valueOf(properties.getShopId()))
                .contentType(MediaType.APPLICATION_JSON)
                .body(GhnOrderDetailRequest.builder().orderCode(orderCode).build())
                .retrieve()
                .body(new ParameterizedTypeReference<GhnResponse<GhnOrderDetailResponse>>() {}));
    }

    // Tra cứu vận đơn theo mã yêu cầu nội bộ.
    public GhnOrderDetailResponse getOrderDetailByClientCode(String clientOrderCode) {
        return executeLookup(() -> restClient.post()
                .uri("/v2/shipping-order/detail-by-client-code")
                .header("ShopId", String.valueOf(properties.getShopId()))
                .contentType(MediaType.APPLICATION_JSON)
                .body(GhnClientCodeRequest.builder().clientOrderCode(clientOrderCode).build())
                .retrieve()
                .body(new ParameterizedTypeReference<GhnResponse<GhnOrderDetailResponse>>() {}));
    }

    // Yêu cầu GHN hủy vận đơn.
    public List<GhnCancelOrderResponse> cancelOrder(String orderCode) {
        return executeOperation(() -> restClient.post()
                .uri("/v2/switch-status/cancel")
                .header("ShopId", String.valueOf(properties.getShopId()))
                .contentType(MediaType.APPLICATION_JSON)
                .body(GhnCancelOrderRequest.builder().orderCodes(List.of(orderCode)).build())
                .retrieve()
                .body(new ParameterizedTypeReference<GhnResponse<List<GhnCancelOrderResponse>>>() {}));
    }

    // Phân loại lỗi tra cứu, không suy diễn lỗi 400 là tạo thất bại.
    private <T> T executeLookup(Supplier<GhnResponse<T>> action) {
        try {
            GhnResponse<T> response = action.get();
            if (response != null && Integer.valueOf(200).equals(response.getCode())
                    && response.getData() != null) return response.getData();
            throw lookupError(response == null ? null : response.getCode(),
                    response == null ? null : response.getMessage());
        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value() == 400) {
                try {
                    var body = new ObjectMapper().readTree(e.getResponseBodyAsString());
                    throw lookupError(body.path("code").asInt(), body.path("message").asText());
                } catch (com.fasterxml.jackson.core.JsonProcessingException ignored) {
                    throw new GhnLookupException("INVALID_RESPONSE");
                }
            }
            throw new GhnLookupException(e.getStatusCode().value() == 401 ||
                    e.getStatusCode().value() == 403 ? "AUTH_ERROR" : "HTTP_ERROR");
        } catch (ResourceAccessException e) {
            throw new GhnLookupException("CONNECTION_ERROR");
        } catch (RestClientException e) {
            throw new GhnLookupException("INVALID_RESPONSE");
        }
    }

    private GhnLookupException lookupError(Integer code, String message) {
        if (Integer.valueOf(400).equals(code) && message != null &&
                message.contains("corev2_tenant_order_detail_by_client_order_code") &&
                message.contains("Đơn hàng không tồn tại")) {
            return new GhnLookupException("NOT_FOUND");
        }
        return new GhnLookupException("GHN_LOOKUP_ERROR");
    }

    //  PRIVATE HELPERS

    // Thực hiện HTTP request và kiểm tra response chung của GHN.
    private <T> T execute(Supplier<GhnResponse<T>> action) {
        try {
            GhnResponse<T> response = action.get();

            if (response == null || !Integer.valueOf(200).equals(response.getCode()) ||
                    response.getData() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY, "Invalid GHN response");
            }

            return response.getData();

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "GHN service is unavailable", e);

        } catch (RestClientException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Could not communicate with GHN", e);
        }
    }

    private void logCreateHttpFailure(GhnCreateOrderRequest request, RestClientResponseException error) {
        Integer code = null;
        String message = null;
        try {
            var response = new ObjectMapper().readTree(error.getResponseBodyAsString());
            if (response != null) {
                var providerCode = response.path("code");
                if (providerCode.canConvertToInt()) code = providerCode.intValue();
                message = response.path("message").asText(null);
            }
        } catch (com.fasterxml.jackson.core.JsonProcessingException ignored) {
            // Phản hồi có thể là HTML từ proxy. Chỉ ghi HTTP status.
        }
        logCreateFailure(request, error.getStatusCode().value(), code, message, "HTTP_ERROR");
    }

    private void logCreateFailure(GhnCreateOrderRequest request, Integer httpStatus,
                                  Integer code, String message, String reason) {
        log.warn("GHN create failed. clientOrderCode={}, httpStatus={}, providerCode={}, reason={}",
                request.getClientOrderCode(), httpStatus, code, reason);
        if (message == null || message.isBlank() || !log.isDebugEnabled()) return;

        String safeMessage = message;
        String fromPhone = request.getFromPhone();
        String toPhone = request.getToPhone();
        if (fromPhone != null && !fromPhone.isBlank()) {
            safeMessage = safeMessage.replace(fromPhone,
                    Objects.equals(fromPhone, toPhone) ? "[from_phone/to_phone]" : "[from_phone]");
        }
        if (toPhone != null && !toPhone.isBlank()) {
            safeMessage = safeMessage.replace(toPhone, "[to_phone]");
        }
        for (String value : new String[] {properties.getToken(), request.getFromName(),
                request.getFromAddress(), request.getToName(), request.getToAddress()}) {
            if (value != null && !value.isBlank()) {
                safeMessage = safeMessage.replace(value, "[redacted]");
            }
        }
        safeMessage = safeMessage.replaceAll("\\p{Cntrl}", " ").trim();
        log.debug("GHN create response message. clientOrderCode={}, message={}",
                request.getClientOrderCode(), safeMessage.substring(0, Math.min(240, safeMessage.length())));
    }

    // Thực hiện API thay đổi dữ liệu và bảo toàn trạng thái chưa xác định.
    private <T> T executeOperation(Supplier<GhnResponse<T>> action) {
        return executeOperation(action, null);
    }

    private <T> T executeOperation(Supplier<GhnResponse<T>> action, GhnCreateOrderRequest request) {
        try {
            GhnResponse<T> response = action.get();

            if (response == null || !Integer.valueOf(200).equals(response.getCode())
                    || response.getData() == null) {
                if (request != null) {
                    logCreateFailure(request, null, response == null ? null : response.getCode(),
                            response == null ? null : response.getMessage(), "INVALID_GHN_RESPONSE");
                }
                throw new GhnOperationException("GHN operation outcome is unknown", true);
            }

            return response.getData();

        } catch (RestClientResponseException e) {
            if (request != null) logCreateHttpFailure(request, e);
            throw new GhnOperationException("Could not determine GHN operation result", true, e);
        } catch (ResourceAccessException e) {
            if (request != null) {
                logCreateFailure(request, null, null, null,
                        e.getMostSpecificCause().getClass().getSimpleName());
            }
            throw new GhnOperationException("GHN connection timeout or unavailable", true, e);

        } catch (RestClientException e) {
            if (request != null) {
                logCreateFailure(request, null, null, null, e.getClass().getSimpleName());
            }
            throw new GhnOperationException("Could not determine GHN operation result", true, e);
        }
    }
}
