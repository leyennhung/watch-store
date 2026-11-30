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

import java.util.List;
import java.util.function.Supplier;

@Component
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
}