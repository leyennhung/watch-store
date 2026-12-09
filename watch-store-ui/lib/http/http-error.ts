//  Chuẩn hóa lỗi API
import { ApiError } from "@/lib/http/http-client";
/**
 * Chuyển lỗi API thành thông báo dễ hiển thị trên giao diện.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.";
    }

    if (error.status === 403) {
      return "Bạn không có quyền thực hiện thao tác này.";
    }

    if (error.status === 0) {
      return "Không thể kết nối đến máy chủ.";
    }

    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Đã xảy ra lỗi không xác định.";
}
