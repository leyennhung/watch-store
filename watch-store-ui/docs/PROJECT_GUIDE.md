# Watch Store UI — hướng dẫn đọc và phát triển

Tài liệu này mô tả trạng thái code hiện tại của frontend, chỉ rõ luồng nào đã nối backend và luồng nào vẫn đang dùng dữ liệu mẫu/local. Đọc mã nguồn thực tế trước khi giả định API hoặc cấu trúc route đã tồn tại.

## 1. Tổng quan

Đây là frontend cửa hàng đồng hồ HORLOGE Genève, xây dựng bằng:

- Next.js `16.3.6` với App Router.
- React và React DOM `19.2.8`.
- TypeScript `5`, bật `strict`; alias `@/*` trỏ về thư mục gốc.
- Tailwind CSS `4`.
- JSON trong `data/` làm dữ liệu mẫu/local.
- npm làm package manager (`package-lock.json` có trong repo).

Backend chạy tách riêng. Frontend hiện không chứa source backend. Cấu hình local trong `.env` đặt `NEXT_PUBLIC_API_URL` thành `http://localhost:8080/api/v1`. Không commit `.env`, token, mật khẩu hoặc thông tin xác thực. Không có phiên bản Node.js được pin trong `package.json`; xác nhận phiên bản phù hợp với Next.js trước khi đổi môi trường.

Lệnh thường dùng:

```bash
npm install
npm run dev
npm run lint
npm run build
npm start
```

Các script trên lần lượt cài dependencies, chạy dev server, lint, build production và chạy production server. `package.json` hiện không khai báo script test.

## 2. Route đang có và phạm vi chưa được mount

Các page đang nằm trong `app/`:

| URL | File | Ghi chú |
| --- | --- | --- |
| `/` | `app/page.tsx` | Redirect sang `/home`. |
| `/home` | `app/home/page.tsx` | Trang chủ; đọc `data/products.json`. |
| `/login` | `app/(auth)/login/page.tsx` | Trang đăng nhập; dùng các sản phẩm mẫu để dựng ảnh/aside. |
| `/register` | `app/(auth)/register/page.tsx` | Trang đăng ký; form gọi auth service. |
| `/verify-email` | `app/verify-email/page.tsx` | File hiện rỗng, chưa có giao diện xử lý xác minh. |

`app/(auth)` là route group của Next.js; tên trong ngoặc không xuất hiện trong URL. `app/layout.tsx` là root layout, cung cấp fonts, header/footer và `StoreProvider`.

Trong repo còn có các màn hình trong `components/` và `features/` cho giỏ hàng, checkout, tìm kiếm, wishlist và admin, nhưng hiện không có page tương ứng trong `app/` ở trạng thái đã khảo sát. Hai file `features/cart/views/page.tsx` và `features/products/views/page.tsx` đang rỗng. Không suy ra rằng các URL hoặc chức năng này đã chạy được chỉ vì component đã tồn tại.

## 3. Luồng auth gọi backend

Đây là mẫu tích hợp backend đang được sử dụng bởi đăng nhập:

```text
app/(auth)/login/page.tsx
  -> features/auth/components/LoginForm.tsx
  -> features/auth/hooks/useAuth.ts
  -> features/auth/services/authService.ts
  -> lib/http-client.ts
  -> http://localhost:8080/api/v1 + endpoint
```

Chi tiết:

1. `LoginForm` đọc email/mật khẩu, kiểm tra dữ liệu cơ bản ở client rồi gọi `handleLogin`.
2. `useAuth` quản lý trạng thái bận, thông báo lỗi và điều hướng; sau thành công hiện điều hướng về `/`, rồi `app/page.tsx` redirect sang `/home`.
3. `authService.login` gửi `POST /auth/login` với `{ email, password }`.
4. `http-client.ts` ghép endpoint với `API_BASE_URL`, JSON-encode request, đọc JSON response và ném lỗi HTTP có `message` nếu request thất bại.
5. Sau khi đăng nhập thành công, auth service lưu `accessToken`, `refreshToken` và user info qua `services/storageService.ts`.
6. Những request sau có thể kèm token lấy từ localStorage. Khi gặp `401`, HTTP client thử `POST /auth/refresh`; nếu refresh lỗi thì xóa token và chuyển về trang login.

Các file auth chính:

- `features/auth/components/LoginForm.tsx`: form và kiểm tra đầu vào.
- `features/auth/components/RegisterForm.tsx`: form đăng ký; tiền xử lý danh xưng/tên, email, điện thoại, mật khẩu.
- `features/auth/hooks/useAuth.ts`: điều phối login/register/logout, thông báo và redirect.
- `features/auth/services/authService.ts`: endpoint và kiểu dữ liệu trả về của các thao tác auth.
- `features/auth/types/auth.type.ts`: request/response/profile types.
- `lib/http-client.ts`: URL gốc, headers, fetch, parse response, lỗi và refresh token.
- `services/storageService.ts`: đọc/ghi/xóa token và user info trong localStorage.

Auth service cũng đã khai báo:

| Thao tác | HTTP endpoint trong code | Trạng thái cần lưu ý |
| --- | --- | --- |
| Đăng nhập | `POST /auth/login` | Người dùng xác nhận đây là luồng auth đã hoàn thiện/gọi BE. |
| Đăng ký | `POST /auth/register` | Đã nối trong code; không coi là đã xác nhận chạy thành công nếu chưa kiểm thử với BE. |
| Đăng xuất | `POST /auth/logout` | Chỉ gọi nếu có refresh token; local auth storage sau đó được xóa. |
| Refresh | `POST /auth/refresh` | Tự gọi sau phản hồi `401` nếu có refresh token. |
| Xác minh email | `POST /auth/verify-email` | Service có endpoint nhưng page `/verify-email` hiện rỗng. |
| Hồ sơ hiện tại | `GET /users/me` | Có trong service; chưa thấy được gọi từ UI hiện tại. |

HTTP client nhận response JSON theo kiểu `ApiResponse<T>` với `code`, `message`, `data` tùy chọn; nếu có `data`, client trả về phần `data`, nếu không thì trả JSON response nguyên vẹn. Khi tích hợp endpoint mới, kiểm tra response thực tế của BE và khai báo type khớp chính xác; generic TypeScript không tự kiểm tra dữ liệu runtime.

### CORS và lỗi kết nối

Frontend gọi trực tiếp host BE trong browser, nên browser yêu cầu BE cho phép đúng origin của frontend, ví dụ `http://localhost:3000`, cùng method/header cần dùng. `localhost` và `127.0.0.1` là hai origin khác nhau. Cần kiểm tra request `OPTIONS` và request `POST` trong DevTools > Network; một endpoint có thể truy cập bằng curl nhưng vẫn bị browser chặn do CORS.

Nếu BE yêu cầu khác với origin local, sửa cấu hình CORS của BE hoặc chạy frontend ở origin đã được cho phép. Không đặt secret của BE vào biến `NEXT_PUBLIC_*` vì các biến này được đưa ra client.

## 4. Trạng thái dữ liệu và API theo chức năng

| Chức năng | Trạng thái hiện tại |
| --- | --- |
| Auth | Có service dùng `lib/http-client.ts` để gọi trực tiếp BE; login là luồng duy nhất được xác nhận hoàn thiện bởi người dùng. |
| Catalog/trang chủ | `app/home/page.tsx` và `lib/products.ts` đọc `data/products.json`; không gọi API catalog. |
| Tìm kiếm/chi tiết sản phẩm | Dùng dữ liệu `allProducts`/helpers phía frontend; cần kiểm tra consumer cụ thể trước khi chuyển sang BE. |
| Giỏ hàng/wishlist | `components/StoreProvider.tsx` giữ state phía client và lưu vào localStorage với key `horloge:store:v1`; không phải cart/wishlist phía server. |
| Checkout/đơn hàng | `lib/order-client.ts` gửi tới URL tương đối `/api/orders`; repo hiện không có `app/api/orders/route.ts` hay route handler tương ứng, cũng không gọi trực tiếp `NEXT_PUBLIC_API_URL`. Không coi đây là tích hợp BE hoàn chỉnh. |
| Admin sản phẩm | `lib/admin-api.ts` gọi `/api/admin/products...` cùng origin; không tự gọi BE. `lib/product-repo.ts` đọc/ghi `data/products.json` trên filesystem local. |
| Admin danh mục | `lib/admin-categories-api.ts` gọi `/api/admin/categories...`; `lib/category-repo.ts` dùng `data/categories.json` và đồng bộ với dữ liệu sản phẩm. Hiện không có `app/api` trong repo được khảo sát. |
| Admin tồn kho | `lib/admin-inventory-api.ts` và `InventoryView` gọi URL `/api/admin/...`; `lib/inventory-repo.ts` lưu tại `data/inventory.json` và cập nhật JSON sản phẩm. Chưa phải luồng BE. |
| Dashboard admin | `lib/admin-data.ts` chứa KPI, doanh thu, đơn hàng, tỷ trọng và hỗ trợ giả lập; comment trong file cũng ghi rõ đây là dữ liệu mẫu. |
| Checkout config | `lib/checkout.ts` chứa lựa chọn giao hàng/thanh toán và thông tin ngân hàng placeholder; cần thay bằng dữ liệu/policy thật từ BE khi tích hợp. |

Các file JSON mẫu:

- `data/products.json`: sản phẩm và dữ liệu join mẫu.
- `data/categories.json`: danh mục mẫu.
- `data/inventory.json`: tồn kho và phiếu kho mẫu.
- `data/productpro.json`: dữ liệu sản phẩm khác; kiểm tra import/consumer trước khi dùng hoặc xóa.

Các repository `product-repo.ts`, `category-repo.ts`, `inventory-repo.ts` là lớp filesystem JSON cho demo/local, không phải repository kết nối database. Ghi file trên serverless/production không phải cơ chế lưu trữ bền vững.

## 5. Cây thư mục và file trọng tâm

```text
app/                 Next.js App Router: layout và page thực sự được mount
  (auth)/            Route group cho đăng nhập/đăng ký
  home/              Trang chủ
  verify-email/      Page xác minh hiện rỗng
components/          UI dùng lại theo storefront, cart, checkout, admin, search...
data/                JSON mẫu/local
features/            Nhóm theo feature; hiện có auth, cart và products
  auth/
    components/      Form và UI auth
    hooks/           useAuth
    services/        authService, gọi BE qua HTTP client
    types/           DTO/request/response types
  cart/views/        File hiện rỗng
  products/views/    File hiện rỗng
lib/                 HTTP client, API adapters, types/validation, format và data access
services/            Storage phía browser
types/               Domain types, ví dụ Product và Category
public/              Static assets
```

File cấu hình quan trọng:

- `package.json`, `package-lock.json`: dependencies và lệnh npm.
- `tsconfig.json`: strict TypeScript và alias `@/*`.
- `next.config.ts`: Next.js config; hiện dùng config mặc định.
- `postcss.config.mjs`, `eslint.config.mjs`: CSS pipeline và lint.
- `.env`: cấu hình máy local; không đưa giá trị bí mật vào tài liệu hoặc commit.
- `AGENTS.md`, `CLAUDE.md`: hướng dẫn cho agent; `CLAUDE.md` tham chiếu `AGENTS.md`. Giữ nguyên các chỉ dẫn Next.js được sinh tự động trong `AGENTS.md`.

Các nhóm component có thể dùng lại:

- Storefront: `components/Hero.tsx`, `ProductGrid.tsx`, `ProductCard.tsx`, `Configurator.tsx`, `Heritage.tsx`, `Booking.tsx`.
- Layout: `components/layout/Header.tsx`, `Footer.tsx`.
- Product detail: `components/detail/`.
- Cart/checkout: `components/cart/`, `components/checkout/`.
- Search: `components/search/`.
- Wishlist: `components/wishlist/`.
- Admin: `components/admin/` cùng các nhóm `products/`, `categories/`, `inventory/`.

## 6. Thứ tự đọc repo

Để hiểu nhanh luồng chạy và tránh đọc nhầm dữ liệu mẫu thành API:

1. `package.json`, `tsconfig.json`, `.env` (chỉ đọc tên biến/host cần thiết; không chia sẻ secrets).
2. `app/page.tsx`, `app/layout.tsx`, rồi page trong `app/` để xác nhận URL nào được mount.
3. Feature tương ứng trong `features/` hoặc `components/`.
4. Hook/controller gọi từ UI.
5. Service hoặc API adapter được hook sử dụng.
6. `lib/http-client.ts` nếu cần gọi BE trực tiếp; `types/` và feature `types/` để đối chiếu DTO.
7. Kiểm tra nguồn dữ liệu cuối: endpoint BE, route handler Next, JSON file hay localStorage.
8. Kiểm tra `data/` và repo/helper để phát hiện mock/hard-code.

Ví dụ auth: bắt đầu từ `app/(auth)/login/page.tsx`, theo `LoginForm.tsx` → `useAuth.ts` → `authService.ts` → `http-client.ts`, cuối cùng xác nhận token được lưu qua `storageService.ts`.

## 7. Pattern khuyến nghị cho chức năng mới gọi trực tiếp BE

1. Xác nhận với BE: URL/method, auth yêu cầu, query/path params, request DTO, response DTO, lỗi nghiệp vụ và pagination.
2. Định nghĩa request/response types trong feature tương ứng (hoặc `types/` nếu dùng chung); không dùng `any` và không suy luận DTO từ dữ liệu mẫu.
3. Thêm hàm vào service theo feature, ví dụ `features/<feature>/services/<feature>Service.ts`; component không tự ghép URL BE.
4. Dùng `lib/http-client.ts` để thống nhất `NEXT_PUBLIC_API_URL`, JSON, token, refresh và lỗi. Nếu cần PUT/PATCH/DELETE, bổ sung helper có type vào HTTP client rồi dùng lại; tránh tạo nhiều wrapper fetch không thống nhất.
5. Nối UI qua hook/service, quản lý loading/error/empty state rõ ràng; bỏ dữ liệu giả ở đúng consumer thay vì chỉ thêm service nhưng vẫn render mock.
6. Nếu endpoint có yêu cầu bảo vệ, không dựa vào việc ẩn nút trong UI; BE vẫn phải kiểm tra token/role.
7. Kiểm thử request thật trong browser Network và xác nhận payload/response với BE. Kiểm tra CORS từ origin đang chạy.

Không dùng các adapter `/api/...` cùng origin như thể chúng tự gọi BE: chúng chỉ hoạt động khi có Next.js Route Handler hoặc proxy tương ứng. Nếu chọn proxy Next.js thay vì gọi trực tiếp, cần tạo route handler chủ động và quyết định cách chuyển tiếp token; không trộn hai mô hình trong cùng một service.

## 8. Ghi chú khi tiếp tục phát triển

- Trước khi bắt đầu một URL mới, kiểm tra file page trong `app/`, không chỉ tìm component cùng tên.
- Thay dữ liệu mẫu bằng API ở tầng data/service và giữ types phù hợp; không thay JSON bằng một mảng hard-code khác trong component.
- Không xóa các file JSON ngay khi nối API: kiểm tra còn consumer, luồng admin demo hoặc import nào phụ thuộc không.
- Với mọi thay đổi API, kiểm tra loading, lỗi mạng, lỗi HTTP, dữ liệu rỗng và response sai shape.
- Giữ nguyên thay đổi chưa commit của người dùng; chỉ sửa file trong phạm vi feature được giao.
