# Watch Store UI

Frontend cửa hàng đồng hồ, xây dựng bằng Next.js App Router, React và TypeScript. Ứng dụng gồm storefront khách hàng và các màn hình quản trị. Đây là ứng dụng độc lập với backend; các luồng có thể dùng API backend.

## Công nghệ

- Next.js 16, React 19, TypeScript 5.
- Tailwind CSS 4.
- TanStack Query, Axios, STOMP client cho một số luồng dữ liệu và chat.
- npm (`package-lock.json`).

## Cài đặt và chạy

Yêu cầu phiên bản Node.js tương thích với Next.js 16 và npm.

```bash
npm ci
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000). Các lệnh khác:

```bash
npm run lint
npm run build
npm start
```

## Cấu hình môi trường

Tạo file `.env.local` cho cấu hình máy cá nhân. Tên biến thường dùng:

| Biến | Mục đích |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | URL gốc API backend, ví dụ `http://localhost:8080/api/v1` |
| `NEXT_PUBLIC_CHAT_WS_URL` | WebSocket chat backend |
| `NEXT_PUBLIC_GHN_SANDBOX_ENABLED` | Bật/tắt hiển thị luồng GHN sandbox nếu được sử dụng |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Đăng nhập Google qua route server |
| `FACEBOOK_APP_ID`, `FACEBOOK_REDIRECT_URI` | Đăng nhập Facebook |

Tên biến cần khớp với các file cấu hình và service hiện tại. Chỉ biến bắt đầu `NEXT_PUBLIC_` mới được đưa ra trình duyệt; **không đặt secret trong biến `NEXT_PUBLIC_*`**. Không commit `.env.local`, token hoặc thông tin xác thực.

## Trang và chức năng

Các page được mount trong `app/`, gồm trang chủ, đăng nhập/đăng ký/khôi phục mật khẩu, sản phẩm/chi tiết, giỏ hàng, checkout/đơn hàng, hồ sơ, wishlist, tra cứu bảo hành và các trang quản trị.

Nhóm quản trị gồm dashboard, sản phẩm, thương hiệu, danh mục, bộ sưu tập, bộ máy, kho/phiếu nhập, đơn hàng, khách hàng/nhân viên, nhà cung cấp, báo cáo và tư vấn/chat. Kiểm tra route trong `app/` để biết URL page cụ thể.


## Cấu trúc chính

```text
app/         Pages và API routes của Next.js
components/  Thành phần giao diện dùng chung
features/    Tổ chức tính năng theo domain
lib/         HTTP client, API adapter, tiện ích và data access
data/        Dữ liệu JSON mẫu/local
services/    Lưu trữ và dịch vụ phía client
types/       Kiểu dữ liệu dùng chung
public/      Tài nguyên tĩnh
```

## Kết nối backend local

Khởi động MySQL/Redis theo hướng dẫn trong [README backend](../watch-store-backend/README.md), sau đó chạy backend tại `http://localhost:8080`. Đặt `NEXT_PUBLIC_API_BASE_URL` trỏ tới `http://localhost:8080/api/v1` nếu service tương ứng dùng cấu hình này. Backend cần cho phép CORS từ `http://localhost:3000`.
