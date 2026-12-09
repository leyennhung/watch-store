package com.watchstore.checkout.integration;

import com.watchstore.checkout.dto.internal.CheckoutContext;
import com.watchstore.checkout.dto.response.ShippingOptionResponse;
import java.util.List;
// Main: định nghĩa các chức năng vận chuyển mà Checkout cần sử dụng.
//Tính khối lượng và kích thước kiện hàng.
//Lấy dịch vụ vận chuyển khả dụng từ GHN.
//Kiểm tra serviceId khách hàng chọn.
//Gọi GHN tính phí vận chuyển.
//Mapping kết quả sang ShippingOptionResponse.
//Xử lý lỗi kết nối và timeout từ GHN.
public interface CheckoutShippingProvider {

    // Lấy các dịch vụ GHN phù hợp và tính phí vận chuyển.
    List<ShippingOptionResponse> getShippingOptions(CheckoutContext context);

    // Kiểm tra dịch vụ đã chọn và tính lại phí vận chuyển.
    ShippingOptionResponse calculateShipping(CheckoutContext context, Integer serviceId);
}