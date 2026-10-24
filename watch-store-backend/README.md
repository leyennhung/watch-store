# Watch Store Backend

## Mục đích và phạm vi

Đây là backend REST API cho nền tảng Watch Store. Repository này chứa ứng dụng
Spring Boot và mã persistence/security; không chứa frontend Next.js hoặc các
mock JSON của giao diện. Nếu giao diện đang hiển thị dữ liệu mẫu, cần tìm và
thay thế ở repository frontend bằng HTTP calls tới các endpoint BE hiện có.

Tính đến hiện tại, API nghiệp vụ đã triển khai chủ yếu thuộc xác thực và hồ sơ
người dùng. Chưa có controller/service cho sản phẩm, danh mục, giỏ hàng, đơn
hàng, tồn kho, wishlist hay quản trị. Các bảng/role/permission có trong migration
không đồng nghĩa các chức năng đó đã có API.

## Công nghệ và môi trường

- Java 21; Maven Wrapper (`mvnw.cmd` trên Windows).
- Spring Boot 3.2.5, Spring MVC, Spring Security, Bean Validation, Spring Data
  JPA, Lombok.
- MySQL là cơ sở dữ liệu chính; Flyway quản lý schema qua migration SQL.
- JWT HS256 cho access/refresh token.
- Redis và Spring Mail có dependency/cấu hình; Redis chưa được dùng trong luồng
  nghiệp vụ hiện tại. Email xác thực có service gửi bất đồng bộ.
- Ứng dụng mặc định chạy profile `dev`, cổng `8080`; CORS hiện chỉ cho phép
  origin `http://localhost:3000`.

### Cấu hình chạy

Đặt cấu hình cần thiết qua environment variables, tối thiểu:

| Biến | Mục đích |
|---|---|
| `DB_URL` | JDBC URL MySQL; mặc định dev trỏ tới `localhost:3306/watch_store` |
| `DB_USERNAME`, `DB_PASSWORD` | Tài khoản MySQL |
| `JWT_SECRET` | Khóa ký JWT dạng Base64, đủ mạnh (tối thiểu 32 bytes sau giải mã) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP gửi email xác thực |
| `SPRING_PROFILES_ACTIVE` | `dev` mặc định; chọn profile khác nếu cần |
| `SERVER_PORT` | Cổng HTTP; mặc định `8080` |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` | Redis, hiện chưa được luồng API sử dụng |

Chạy trên Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

Chạy tests:

```powershell
.\mvnw.cmd test
```

Ứng dụng cần MySQL/database phù hợp để Flyway chạy và Hibernate `validate`
schema. Không dùng `target/` làm nguồn sự thật: đây là output build sinh tự động.

**Lưu ý bảo mật:** `application-dev.yml` hiện có giá trị nhạy cảm được ghi trực
tiếp trong cấu hình. Không sao chép giá trị đó vào tài liệu/log/chat; cần rotate
các credential đã lộ, loại bỏ giá trị literal khỏi source và chỉ nạp qua biến môi
trường hoặc secret manager. `application.yaml` yêu cầu JWT secret không rỗng,
nhưng cấu hình profile dev hiện có fallback riêng.

## API hiện có

Base URL local: `http://localhost:8080`; tất cả API nghiệp vụ có prefix
`/api/v1`.

| Method | Endpoint | Xác thực | Nội dung |
|---|---|---|---|
| `POST` | `/auth/register` | Không | Tạo tài khoản `PENDING_VERIFICATION`, lưu hash token xác thực và khởi chạy gửi email; trả `201` |
| `GET` | `/auth/verify-email?token=...` | Không | Xác thực email từ link |
| `POST` | `/auth/verify-email` | Không | Xác thực email với JSON `{"token":"..."}` |
| `POST` | `/auth/login` | Không | Đăng nhập, tạo session và trả access/refresh token |
| `POST` | `/auth/refresh` | Không | Đổi refresh token lấy cặp token mới |
| `POST` | `/auth/logout` | Không | Nhận `refreshToken`, thu hồi token và session liên quan |
| `POST` | `/auth/logout-all` | Có | Hủy toàn bộ session của user đăng nhập |
| `GET` | `/users/me` | Access token | Lấy hồ sơ của user đang đăng nhập |

Endpoint auth sử dụng request/response DTO tại `auth/dto`; user profile dùng
`user/dto/response/UserProfileResponse.java`. Request đăng nhập có dạng:

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

Response đăng nhập chứa `accessToken`, `refreshToken`, `tokenType` (`Bearer`),
`userId`, `email`, `fullName`, `roles`. Gọi endpoint được bảo vệ với header:

```http
Authorization: Bearer <accessToken>
```

### Luồng auth thực tế

1. `POST /api/v1/auth/register`: password được BCrypt hash, user nhận role
   `CUSTOMER` và trạng thái `PENDING_VERIFICATION`; raw token gửi qua email còn
   DB chỉ lưu SHA-256 hash.
2. Mở link xác thực email hoặc gọi `POST /api/v1/auth/verify-email`. Token chỉ
   dùng một lần và hết hạn sau 24 giờ; user chuyển sang `ACTIVE`.
3. `POST /api/v1/auth/login`: nếu hợp lệ thì tạo session, access JWT và refresh
   JWT; refresh token lưu trong DB dưới dạng hash. Sai password được đếm và có
   ngưỡng khóa tạm thời trong service.
4. Gọi `/users/me` với access token. JWT filter xác thực token, kiểm tra
   `auth_version` và trạng thái session trong DB rồi đặt user vào
   `SecurityContext`.
5. Khi access token hết hạn, gửi `POST /api/v1/auth/refresh` với
   `{"refreshToken":"..."}`. Refresh token cũ được đánh dấu đã dùng và token mới
   được cấp.
6. Logout gửi `{"refreshToken":"..."}` tới `/api/v1/auth/logout`; logout-all
   yêu cầu access token và thu hồi mọi session.

Việc gửi email chạy bất đồng bộ. `EmailService` hiện log lỗi gửi mail thay vì
trả lỗi đó về request đăng ký; do vậy response đăng ký thành công chưa đảm bảo
email đã tới nơi. Nếu email không đến được thì luồng verify bình thường không có
token để tiếp tục.

## Cấu trúc mã nguồn và vai trò file

```text
src/main/java/com/watchstore/
├── WatchStoreBackendApplication.java  # Spring Boot entry point; bật async
├── auth/
│   ├── controller/AuthController.java # HTTP routes cho register/login/refresh/verify/logout
│   ├── dto/request/                   # Payloads vào API và validation
│   ├── dto/response/                  # Payloads trả về từ auth
│   ├── entity/                        # Session, refresh token, verification/reset token
│   ├── repository/                    # Truy vấn persistence auth
│   └── service/                       # AuthService, EmailService, SecurityAuditService
├── user/
│   ├── controller/UserController.java # GET /users/me
│   ├── dto/response/                  # UserProfileResponse
│   ├── entity/                        # User và UserStatus
│   ├── repository/                    # UserRepository
│   └── service/                       # UserService
├── role/
│   ├── entity/                        # Role, Permission, quan hệ role/user
│   └── repository/
├── security/
│   ├── config/SecurityConfig.java     # Stateless filter chain, route permissions, CORS
│   ├── filter/JwtAuthenticationFilter.java
│   ├── jwt/JwtService.java             # Sign, parse, validate JWT
│   └── entity/SecurityEvent.java
├── common/
│   ├── dto/ErrorResponse.java
│   └── exception/                     # AppException, ErrorCode, global handler
└── config/                             # JPA/Redis/Web config (một số class còn rỗng)

src/main/resources/
├── application.yaml                   # Cấu hình chung, profile mặc định, port/JWT
├── application-dev.yml                # MySQL, mail, Redis và logging dev
├── application-prod.yml               # Cấu hình production qua env
└── db/migration/V1__...sql            # Flyway migrations theo thứ tự phiên bản

src/test/java/com/watchstore/
└── WatchStoreBackendApplicationTests.java # Hiện chỉ có context-load test
```

## Luồng xử lý request và cách implement API mới

Luồng runtime:

```text
HTTP request
  -> SecurityConfig / JwtAuthenticationFilter
  -> Controller (route, DTO, @Valid)
  -> Service (nghiệp vụ, @Transactional)
  -> Repository (Spring Data JPA)
  -> Entity / MySQL schema do Flyway quản lý
  -> DTO response
```

Khi triển khai chức năng BE mới, nên làm theo thứ tự:

1. Xác định API contract (method/path, quyền truy cập, request/response, lỗi,
   phân trang nếu cần) và kiểm tra không có endpoint/service tương tự.
2. Tạo request/response DTO có Bean Validation; không nhận/trả trực tiếp JPA
   entity qua HTTP.
3. Tạo/cập nhật Entity và Repository theo domain.
4. Nếu đổi schema, thêm migration Flyway phiên bản kế tiếp; không sửa migration
   đã chạy trên môi trường dùng chung.
5. Implement nghiệp vụ trong Service; đặt transaction ở đây và dùng repository.
6. Tạo Controller mỏng, chỉ điều phối request và trả status/DTO.
7. Cập nhật `SecurityConfig`/method authorization khi cần; seed permission
   không tự động tạo authorization check. Không giả định `roles` trong JWT hay
   DB permissions đã được enforce cho API mới.
8. Thêm test cho validation, kết quả HTTP, nghiệp vụ và persistence; cập nhật
   tài liệu API/architecture.
9. Tích hợp frontend bằng HTTP tới API thật, dùng `Authorization: Bearer ...`
   cho route bảo vệ, quản lý refresh token theo luồng auth, hiển thị lỗi BE.
   Không dùng mock/hardcoded JSON làm fallback giả cho lỗi API.

Các điểm vào quan trọng để bắt đầu lần theo auth:

1. `AuthController` -> 2. request/response DTO -> 3. `AuthService` ->
4. repository/entity -> 5. `JwtService` và `JwtAuthenticationFilter` ->
6. `SecurityConfig` và `GlobalExceptionHandler` -> 7. migration -> 8. tests.

## Giới hạn hiện tại và lưu ý cho agent

- Chỉ có hai REST controllers: `AuthController` và `UserController`.
- `UserService` chỉ có helper lưu/cập nhật entity, chưa được dùng bởi endpoint
  profile; `GET /users/me` lấy principal trực tiếp.
- `PasswordResetToken` và migration reset-password hiện chưa có API reset mật
  khẩu. Schema security events có ghi một số sự kiện qua
  `SecurityAuditService`, nhưng chưa có API đọc/quản trị sự kiện.
- Seeded roles/permissions không phải endpoint; hiện filter gắn role names làm
  authorities, chưa có bộ API nghiệp vụ phân quyền đầy đủ.
- Test hiện tại chỉ kiểm tra Spring context; chưa thay thế integration tests cho
  API, DB migrations và các nhánh refresh/replay.
- Xem `src/docs/ARCHITECTURE.md` để biết chi tiết kiến trúc; xác minh trạng thái
  bằng source code trước khi giả định tính năng đã hoàn thiện.
