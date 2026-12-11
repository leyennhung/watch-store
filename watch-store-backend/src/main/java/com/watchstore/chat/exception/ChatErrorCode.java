package com.watchstore.chat.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

/**
 * Mã lỗi riêng của module chat. Được trả về trong {@code data.errorCode} của ApiResponse
 * (chỉ với API chat) để frontend phân biệt chính xác các trường hợp lỗi.
 */
@Getter
@RequiredArgsConstructor
public enum ChatErrorCode {
    CHAT_CONVERSATION_NOT_FOUND("Không tìm thấy cuộc hội thoại", HttpStatus.NOT_FOUND),
    CHAT_FORBIDDEN("Bạn không có quyền thực hiện thao tác này trên cuộc hội thoại", HttpStatus.FORBIDDEN),
    CHAT_INVALID_STATUS("Trạng thái cuộc hội thoại không cho phép thao tác này", HttpStatus.CONFLICT),
    CHAT_ALREADY_ASSIGNED("Cuộc hội thoại đã được nhân viên khác tiếp nhận", HttpStatus.CONFLICT),
    CHAT_OPEN_CONVERSATION_EXISTS("Bạn đang có một cuộc hội thoại chưa kết thúc", HttpStatus.CONFLICT),
    CHAT_CONVERSATION_CLOSED("Cuộc hội thoại đã đóng. Vui lòng bắt đầu cuộc hội thoại mới", HttpStatus.CONFLICT),
    CHAT_STAFF_NOT_ELIGIBLE("Nhân viên được chọn không đủ điều kiện hỗ trợ", HttpStatus.UNPROCESSABLE_ENTITY),
    CHAT_INVALID_MESSAGE("Tin nhắn phải có nội dung hoặc tệp đính kèm", HttpStatus.BAD_REQUEST),
    CHAT_MESSAGE_TOO_LONG("Nội dung tin nhắn vượt quá độ dài cho phép", HttpStatus.BAD_REQUEST),
    CHAT_DUPLICATE_CLIENT_MESSAGE("Mã tin nhắn đã được sử dụng cho cuộc hội thoại khác", HttpStatus.CONFLICT),
    CHAT_INVALID_CURSOR("Tham số phân trang không hợp lệ", HttpStatus.BAD_REQUEST),
    CHAT_INVALID_REQUEST("Dữ liệu yêu cầu không hợp lệ", HttpStatus.BAD_REQUEST),
    CHAT_RATE_LIMITED("Bạn thao tác quá nhanh, vui lòng thử lại sau", HttpStatus.TOO_MANY_REQUESTS),
    CHAT_ORDER_NOT_FOUND("Không tìm thấy đơn hàng của bạn", HttpStatus.NOT_FOUND),
    CHAT_PRODUCT_NOT_FOUND("Không tìm thấy sản phẩm", HttpStatus.NOT_FOUND),
    CHAT_CONCURRENT_UPDATE("Cuộc hội thoại vừa được cập nhật, vui lòng thử lại", HttpStatus.CONFLICT),
    CHAT_ATTACHMENT_NOT_FOUND("Không tìm thấy tệp đính kèm", HttpStatus.NOT_FOUND),
    CHAT_ATTACHMENT_UNAVAILABLE("Tệp đính kèm đã được sử dụng, đã hết hạn hoặc không thuộc về bạn", HttpStatus.CONFLICT),
    CHAT_ATTACHMENT_LIMIT("Số lượng hoặc loại tệp đính kèm không hợp lệ", HttpStatus.BAD_REQUEST),
    CHAT_FILE_EMPTY("Tệp tải lên đang trống", HttpStatus.BAD_REQUEST),
    CHAT_FILE_TOO_LARGE("Tệp vượt quá dung lượng cho phép", HttpStatus.PAYLOAD_TOO_LARGE),
    CHAT_FILE_TYPE_NOT_ALLOWED("Định dạng tệp không được hỗ trợ", HttpStatus.UNSUPPORTED_MEDIA_TYPE),
    CHAT_VIDEO_TOO_LONG("Video vượt quá thời lượng cho phép", HttpStatus.UNPROCESSABLE_ENTITY),
    CHAT_STORAGE_UNAVAILABLE("Dịch vụ lưu trữ tệp tạm thời không khả dụng", HttpStatus.SERVICE_UNAVAILABLE);

    private final String defaultMessage;
    private final HttpStatus httpStatus;
}
