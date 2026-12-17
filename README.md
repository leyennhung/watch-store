# Watch Store

Watch Store là hệ thống thương mại điện tử đồng hồ, gồm giao diện khách hàng/quản trị và backend REST API. Mã nguồn được chia thành hai ứng dụng độc lập:

| Thành phần | Công nghệ | Tài liệu |
|---|---|---|
| Frontend | Next.js, React, TypeScript | [watch-store-ui/README.md](./watch-store-ui/README.md) |
| Backend | Java, Spring Boot, MySQL, Redis | [watch-store-backend/README.md](./watch-store-backend/README.md) |

## Chức năng hệ thống

- Tài khoản: đăng ký/đăng nhập, xác minh email, khôi phục mật khẩu và hồ sơ.
- Cửa hàng: duyệt/tìm sản phẩm, thương hiệu, danh mục, giỏ hàng, yêu thích và checkout.
- Đơn hàng: theo dõi đơn, thanh toán VNPay, giao nhận GHN và yêu cầu trả hàng.
- Quản trị: sản phẩm, danh mục, thương hiệu, nhà cung cấp, kho, đơn hàng, người dùng, chat, dashboard và báo cáo.
- Hỗ trợ khách hàng: chat realtime và chatbot.

Mức độ tích hợp backend và trạng thái dữ liệu có thể khác nhau theo feature. Hãy xem README của từng ứng dụng và kiểm tra luồng code cụ thể trước khi xem một màn hình là đã nối API hoàn chỉnh.

## Yêu cầu

- Node.js/npm phiên bản tương thích với Next.js trong `watch-store-ui/package.json`.
- Java 21 cho backend.
- Docker Desktop và Docker Compose để chạy MySQL, Redis.

## Khởi động môi trường local

### 1. Cấu hình backend

Tạo/cập nhật `watch-store-backend/.env` theo README backend. Không commit file `.env` hoặc thông tin xác thực.

### 2. Khởi động database và cache

```powershell
cd watch-store-backend
docker compose up -d
docker compose ps
```

Compose mở MySQL tại `localhost:3306` và Redis tại `localhost:6379`. Nếu chuyển từ XAMPP, export database cũ trước khi dừng/gỡ XAMPP, sau đó import bản sao vào MySQL Docker. Không dùng `docker compose down -v` nếu cần giữ dữ liệu volume.

### 3. Chạy backend

Trong thư mục `watch-store-backend`:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend mặc định phục vụ tại `http://localhost:8080`.

### 4. Chạy frontend

Mở terminal khác, tạo `watch-store-ui/.env.local` với URL backend phù hợp, cài dependencies và chạy ứng dụng:

```bash
cd watch-store-ui
npm ci
npm run dev
```

Frontend mặc định phục vụ tại `http://localhost:3000`. Backend cần cho phép CORS từ origin này.

## Cấu trúc repository

```text
watch-store-backend/  Spring Boot API, migration database, Docker Compose MySQL/Redis
watch-store-ui/       Next.js storefront và giao diện quản trị
docs/                 Tài liệu nghiệp vụ và báo cáo dự án
```

## Tài liệu

- [Backend: cài đặt, cấu hình, nhóm API](./watch-store-backend/README.md)
- [Frontend: cài đặt, cấu hình, cấu trúc](./watch-store-ui/README.md)
- [Frontend project guide](./watch-store-ui/docs/PROJECT_GUIDE.md)
- [Tài liệu Use Case](./docs/use-case/)

## Bảo mật và dữ liệu

Không commit `.env`, `.env.local`, API keys, token hay mật khẩu. Dùng biến môi trường riêng cho từng máy. Database local được lưu trong Docker volume `mysql-data`; sao lưu/export dữ liệu định kỳ và tránh xóa volume khi chưa có bản backup.
