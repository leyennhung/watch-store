# Watch Store Backend

REST API backend cho hệ thống bán lẻ đồng hồ Watch Store. Backend được xây dựng bằng Spring Boot, cung cấp API cho cửa hàng, tài khoản khách hàng và các chức năng quản trị.

## Công nghệ

- Java 21, Spring Boot 3.2.5, Maven Wrapper.
- Spring Web, Spring Security, Spring Data JPA, Validation.
- MySQL 8 và Flyway để quản lý schema; Hibernate kiểm tra schema khi khởi động.
- Redis cho cache, giới hạn tần suất và dữ liệu tạm trong một số luồng.
- JWT, Spring Mail, WebSocket/STOMP, Cloudinary; tích hợp ngoài gồm GHN, VNPay và Google/Facebook OAuth.

## Chạy local

Yêu cầu Java 21 và Docker Desktop. Tạo hoặc cập nhật file `.env` cục bộ (không commit file chứa thông tin xác thực). Compose đọc `DB_PASSWORD` từ file này để khởi tạo MySQL.

```powershell
# Tại thư mục watch-store-backend: khởi động MySQL và Redis
docker compose up -d
docker compose ps

# Chạy API trên máy host
.\mvnw.cmd spring-boot:run
```

API mặc định chạy tại `http://localhost:8080`; health check thường dùng `http://localhost:8080/actuator/health` nếu endpoint actuator được bật. Dừng dịch vụ bằng `docker compose down`. Volume `mysql-data` và `redis-data` giữ dữ liệu; **không dùng `docker compose down -v` nếu cần giữ database**.

Backend chạy ngoài Docker nên JDBC URL phải dùng `localhost`, ví dụ:

```dotenv
DB_URL=jdbc:mysql://localhost:3306/watch_store?useSSL=false&allowPublicKeyRetrieval=true&connectionTimeZone=%2B07:00&forceConnectionTimeZoneToSession=true
DB_USERNAME=root
DB_PASSWORD=<mat-khau-mysql>
REDIS_HOST=localhost
REDIS_PORT=6379
```

Không để MySQL của XAMPP và MySQL Docker cùng chiếm cổng `3306`. Để chuyển dữ liệu XAMPP, export database trước, khởi động MySQL Docker rồi import file SQL vào database `watch_store`.

## Cấu hình chính

Ứng dụng mặc định dùng profile `dev`. Các cấu hình tích hợp được nạp từ biến môi trường/file `.env`, gồm:

| Nhóm | Biến tiêu biểu |
|---|---|
| Database | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` |
| Redis | `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_DATABASE` |
| Ứng dụng và bảo mật | `SPRING_PROFILES_ACTIVE`, `SERVER_PORT`, `JWT_SECRET` |
| Email | `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` |
| Tích hợp | `CLOUDINARY_*`, `GHN_*`, `VNPAY_*`, `GOOGLE_*`, `FACEBOOK_*`, `GEMINI_*` |

Xem cấu hình chi tiết tại `src/main/resources/application*.yml`. Không đưa mật khẩu, token hoặc khóa bí mật vào README, log hay Git.

## Nhóm API

Base path: `/api/v1`. Endpoint được khai báo trong các controller tại `src/main/java/com/watchstore`.

- **Tài khoản:** đăng ký, đăng nhập, OAuth, xác minh email, khôi phục mật khẩu, hồ sơ và phiên đăng nhập (`/auth`, `/users`).
- **Cửa hàng:** trang chủ, sản phẩm, thương hiệu, danh mục, bộ sưu tập, giỏ hàng, wishlist, checkout và tra cứu bảo hành.
- **Đơn hàng và thanh toán:** đơn hàng khách hàng, VNPay, yêu cầu trả hàng/hoàn tiền và quản lý vận chuyển.
- **Quản trị:** sản phẩm, thuộc tính, thương hiệu, danh mục, bộ sưu tập, bộ máy, nhà cung cấp, kho, đơn hàng, người dùng, phân quyền, dashboard và doanh thu (`/mgmt`, `/admin`).
- **Hỗ trợ:** chat khách hàng/nhân viên, chatbot và địa chỉ GHN.

Một số API yêu cầu access token và quyền phù hợp. Xem `SecurityConfig` cùng controller tương ứng để biết quyền và DTO cụ thể. Một số tích hợp cần credential bên thứ ba mới hoạt động đầy đủ.

## Kiểm tra và build

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
```

Flyway chạy migration khi ứng dụng kết nối database; Hibernate dùng `ddl-auto: validate`, vì vậy schema phải khớp entity hiện tại.

## Cấu trúc mã nguồn

```text
src/main/java/com/watchstore/   Controller, service, repository, entity theo module
src/main/resources/             Cấu hình Spring và migration/baseline Flyway
src/test/java/                  Unit/integration tests
docker-compose.yml              MySQL và Redis cho môi trường local
```
