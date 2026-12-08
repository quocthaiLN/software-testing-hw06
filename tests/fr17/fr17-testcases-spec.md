# Đặc tả 105 Test Cases — API 3 (`FR-17`: Quản lý Mã Giảm Giá / Coupon Management CRUD)

| Thông tin | Giá trị |
| --- | --- |
| **Feature ID** | `FR-17` — Quản lý Mã Giảm Giá (Coupon Management CRUD) |
| **Endpoints** | 1. `GET /api/coupons` (`http://localhost:3000/api/coupons`)<br>2. `POST /api/admin/coupons` (`http://localhost:3000/api/admin/coupons`)<br>3. `DELETE /api/admin/coupons/:id` (`http://localhost:3000/api/admin/coupons/:id`) |
| **Số lượng Test Cases** | **105** (**35** cho `GET /api/coupons`: `FR17-GET-TC01`–`TC35` + **35** cho `POST /api/admin/coupons`: `FR17-POST-TC01`–`TC35` + **35** cho `DELETE /api/admin/coupons/:id`: `FR17-DEL-TC01`–`TC35`) |
| **Nguồn đặc tả** | `eshop-sut/api_specification.md` §5.2, §6.4; `eshop-sut/README.md` §6 (`FR-12`, `FR-17`) & §9 (`SEC-01`–`SEC-07`); `eshop-sut/backend/server.js` (dòng 355–360, 456–488); `eshop-sut/backend/database.js` (dòng 28–46) |
| **Dữ liệu chuẩn hóa** | [fr17-testdata.json](fr17-testdata.json) |
| **Script DB Test Data** | [fr17-db-manager.js](fr17-db-manager.js) |
| **Header định danh** | `X-Student-Id: 23120352` (bắt buộc gắn qua Pre-request Script khi thực thi) |

---

## 1. Tổng quan Phân bổ Kỹ thuật Kiểm thử (105 Test Cases = 35 × 3 APIs)

| API | Domain Partitioning & BVA | State Transitions (Lượt dùng & CRUD) | Security Testing (`FR-12`, `SEC-01`–`SEC-07`) | Schema Validation & Protocol | Tổng |
| --- | :---: | :---: | :---: | :---: | :---: |
| **API 3A: `GET /api/coupons`** | 12 (`TC01`–`TC12`) | 9 (`TC13`–`TC21`) | 9 (`TC22`–`TC30`) | 5 (`TC31`–`TC35`) | **35** |
| **API 3B: `POST /api/admin/coupons`** | 16 (`TC01`–`TC16`) | 6 (`TC17`–`TC22`) | 8 (`TC23`–`TC30`) | 5 (`TC31`–`TC35`) | **35** |
| **API 3C: `DELETE /api/admin/coupons/:id`** | 12 (`TC01`–`TC12`) | 9 (`TC13`–`TC21`) | 9 (`TC22`–`TC30`) | 5 (`TC31`–`TC35`) | **35** |
| **Tổng cộng (`FR-17`)** | **40** | **24** | **26** | **15** | **105** |

---

## 2. Nguyên tắc Quản lý Test Data Độc Lập (Direct SQLite)

1. **Mỗi test case sở hữu test data riêng biệt (100% cô lập):**
   - Toàn bộ **105 test cases** sử dụng **115 tài khoản `users` duy nhất** (`fr17_get_tc<NN>@fr17test.local`, `fr17_post_tc<NN>@fr17test.local`, `fr17_del_tc<NN>@fr17test.local`), **67 mã `coupons` tiền điều kiện duy nhất** (cùng **28 mã `cleanupCouponCodes`** cho các test case `POST`) và **24 bản ghi `coupon_usage`** gắn riêng cho từng cặp `(coupon_id, user_id)`.
   - **0 trùng lặp** email hoặc mã coupon giữa các test cases; mỗi TC chạy hoàn toàn độc lập, không phụ thuộc thứ tự chạy.
2. **Không gửi chuỗi HTTP request để tạo điều kiện:**
   - Script [fr17-db-manager.js](fr17-db-manager.js) thao tác trực tiếp trên `eshop-sut/backend/database.sqlite` (dùng `sqlite3` sẵn có của backend) để dựng thẳng `users`, `coupons` (hỗ trợ `expiredAtOffsetSec` tính động `now ± 60s`) và đúng số dòng `coupon_usage` (`0`, `1`, `2`, `3`).
3. **Bảo vệ dữ liệu gốc SUT & Dọn dẹp triệt để:**
   - Khóa cứng bảo vệ: `PROTECTED_EMAILS = ["admin@eshop.com", "test@eshop.com"]` và `PROTECTED_COUPON_CODES = ["SAVE10", "BIGBUY", "VIP100", "EXPIRED"]`.
   - Lệnh `cleanup` xóa sạch cả `dbSeed` lẫn các mã do `POST /api/admin/coupons` sinh ra trong quá trình chạy (`cleanupCouponCodes` và dòng `code IS NULL` nếu SUT lỡ chèn), đưa CSDL về nguyên trạng (`0` bản ghi FR-17, `users=2/2`, `coupons=4/4`).

### Lệnh sử dụng Script DB

```bash
# 1. Seed toàn bộ test data độc lập cho 105 TCs (sau khi backend đã khởi động)
node submission/tests/fr17/fr17-db-manager.js seed

# Hoặc seed riêng cho từng API / từng TC cụ thể:
node submission/tests/fr17/fr17-db-manager.js seed --api get-coupons
node submission/tests/fr17/fr17-db-manager.js seed --api create-coupon
node submission/tests/fr17/fr17-db-manager.js seed --api delete-coupon
node submission/tests/fr17/fr17-db-manager.js seed --tc FR17-DEL-TC16

# 2. Kiểm tra trạng thái bản ghi test và dữ liệu gốc SUT
node submission/tests/fr17/fr17-db-manager.js status

# 3. Đối chiếu hậu điều kiện DB sau khi chạy request
node submission/tests/fr17/fr17-db-manager.js verify --api create-coupon
node submission/tests/fr17/fr17-db-manager.js verify --tc FR17-DEL-TC01 --json

# 4. Dọn dẹp triệt để sau khi kiểm thử xong
node submission/tests/fr17/fr17-db-manager.js cleanup
```

---

## 3. Sơ đồ Chuyển Trạng Thái (Vòng đời CRUD & Số Lượt Dùng `coupon_usage`)

```mermaid
stateDiagram-v2
    [*] --> NonExistent : Chưa tồn tại trong bảng coupons
    NonExistent --> Active_0_of_N : POST /api/admin/coupons (200/201, usage=0/N)
    Active_0_of_N --> Active_0_of_N : GET /api/coupons (200 OK, idempotent)
    Active_0_of_N --> Active_0_of_N : POST trùng code (409/400, không ghi đè)
    Active_0_of_N --> PartiallyUsed : Seed coupon_usage 0 < count < N
    PartiallyUsed --> Exhausted : Seed coupon_usage count == N
    Exhausted --> OverLimit : Seed coupon_usage count > N
    Active_0_of_N --> Deleted : DELETE /api/admin/coupons/:id (200 OK)
    PartiallyUsed --> Deleted : DELETE /api/admin/coupons/:id (200 OK)
    Exhausted --> Deleted : DELETE /api/admin/coupons/:id (200 OK)
    Deleted --> Deleted : DELETE lại cùng :id (404 Not Found)
    Deleted --> Active_0_of_N : POST lại cùng code sau khi xóa (200/201)
```

---

## Chi tiết 35 Test Cases — API 3A: `GET /api/coupons` (`FR-17`)

### Nhóm 1 — Domain Partitioning & BVA (`FR17-GET-TC01` – `FR17-GET-TC12`)

| TC ID | Kỹ thuật | Tham chiếu | Mục tiêu | DB Seed (Độc lập) | Request (`GET /api/coupons`) | Expected Result | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR17-GET-TC01` | DP (Valid `percent`) | `FR-17`, `FR-12`, §5.2 | Admin xem danh sách chứa mã `percent` hợp lệ (`10%`, `min=300000`, `max=1`) | Admin `fr17_get_tc01`; Coupon `FR17_GET_TC01` (`percent`, `10`, `min=300000`, `2099-12-31`, `active=1`, `max=1`) | JWT Admin `tc01`; không query params | `200 OK`; mảng JSON chứa `FR17_GET_TC01` khớp đầy đủ trường dữ liệu | Xóa `tc01`, `FR17_GET_TC01` |
| `FR17-GET-TC02` | DP (Valid `fixed`) | `FR-17`, `FR-12`, §5.2 | Admin xem danh sách chứa mã `fixed` hợp lệ (`50000`, `min=500000`, `max=1`) | Admin `fr17_get_tc02`; Coupon `FR17_GET_TC02` (`fixed`, `50000`, `min=500000`, `2099-12-31`, `active=1`, `max=1`) | JWT Admin `tc02`; không query params | `200 OK`; mảng JSON chứa `FR17_GET_TC02` khớp đầy đủ trường `fixed` | Xóa `tc02`, `FR17_GET_TC02` |
| `FR17-GET-TC03` | DP (`is_active=0`) | `FR-17`, §5.2 | Admin xem danh sách bao gồm cả mã đang bị vô hiệu hóa (`is_active=0`) | Admin `fr17_get_tc03`; Coupon `FR17_GET_TC03` (`fixed`, `50000`, `min=100000`, `active=0`) | JWT Admin `tc03` | `200 OK`; trả về `FR17_GET_TC03` với `is_active = 0` | Xóa `tc03`, `FR17_GET_TC03` |
| `FR17-GET-TC04` | DP (Expired `2020-01-01`) | `FR-17`, §5.2 | Admin xem danh sách bao gồm cả mã đã hết hạn (`expired_at = 2020-01-01`) | Admin `fr17_get_tc04`; Coupon `FR17_GET_TC04` (`fixed`, `30000`, `min=100000`, `expired_at=2020-01-01`) | JWT Admin `tc04` | `200 OK`; trả về `FR17_GET_TC04` với `expired_at = "2020-01-01"` | Xóa `tc04`, `FR17_GET_TC04` |
| `FR17-GET-TC05` | BVA (`expired_at = now+60s`) | `FR-17`, §5.2 | Mã gần biên hết hạn (`expiredAtOffsetSec: 60`) hiển thị chính xác | Admin `fr17_get_tc05`; Coupon `FR17_GET_TC05` (`fixed`, `20000`, `min=100000`, `expired_at=now+60s`) | JWT Admin `tc05` | `200 OK`; trả về `FR17_GET_TC05` giữ nguyên mốc thời gian `now+60s` | Xóa `tc05`, `FR17_GET_TC05` |
| `FR17-GET-TC06` | BVA (`min_order_amount = 0`) | `FR-17`, `database.js:34` | Biên dưới `min_order_amount = 0` không bị ép kiểu `null` hay mất trường | Admin `fr17_get_tc06`; Coupon `FR17_GET_TC06` (`percent`, `10`, `min=0`) | JWT Admin `tc06` | `200 OK`; `FR17_GET_TC06` có `min_order_amount === 0` | Xóa `tc06`, `FR17_GET_TC06` |
| `FR17-GET-TC07` | BVA (`discount_value = 1`) | `FR-17`, `database.js:33` | Biên dương nhỏ nhất `discount_value = 1` | Admin `fr17_get_tc07`; Coupon `FR17_GET_TC07` (`percent`, `1`, `min=100000`) | JWT Admin `tc07` | `200 OK`; `FR17_GET_TC07` có `discount_value === 1` | Xóa `tc07`, `FR17_GET_TC07` |
| `FR17-GET-TC08` | BVA (`discount_value = 100`) | `FR-17`, `database.js:33` | Biên trên loại phần trăm `discount_value = 100` | Admin `fr17_get_tc08`; Coupon `FR17_GET_TC08` (`percent`, `100`, `min=100000`) | JWT Admin `tc08` | `200 OK`; `FR17_GET_TC08` có `type="percent"`, `discount_value === 100` | Xóa `tc08`, `FR17_GET_TC08` |
| `FR17-GET-TC09` | BVA (`max_uses_per_user = 1`) | `FR-17`, `database.js:37` | Biên dưới `max_uses_per_user = 1` | Admin `fr17_get_tc09`; Coupon `FR17_GET_TC09` (`fixed`, `25000`, `min=100000`, `max=1`) | JWT Admin `tc09` | `200 OK`; `FR17_GET_TC09` có `max_uses_per_user === 1` | Xóa `tc09`, `FR17_GET_TC09` |
| `FR17-GET-TC10` | BVA (`max_uses_per_user = 999999`) | `FR-17`, `database.js:37` | Biên trên lớn `max_uses_per_user = 999999` không tràn số | Admin `fr17_get_tc10`; Coupon `FR17_GET_TC10` (`fixed`, `25000`, `min=100000`, `max=999999`) | JWT Admin `tc10` | `200 OK`; `FR17_GET_TC10` có `max_uses_per_user === 999999` | Xóa `tc10`, `FR17_GET_TC10` |
| `FR17-GET-TC11` | BVA (`code` min len = 1) | `FR-17`, `database.js:31` | Mã giảm giá ngắn nhất 1 ký tự (`"G"`) | Admin `fr17_get_tc11`; Coupon `"G"` (`fixed`, `10000`, `min=100000`) | JWT Admin `tc11` | `200 OK`; mảng JSON chứa đúng mã `"G"` | Xóa `tc11`, `"G"` |
| `FR17-GET-TC12` | DP (Unexpected Query Params) | `FR-17`, §5.2 | Tham số truy vấn không hỗ trợ `?search=FR17&limit=1` được xử lý an toàn | Admin `fr17_get_tc12`; Coupon `FR17_GET_TC12` (`fixed`, `15000`, `min=100000`) | JWT Admin `tc12`; `?search=FR17&limit=1` | `200 OK`; không lỗi `4xx`/`5xx`, trả mảng JSON hợp lệ chứa `FR17_GET_TC12` | Xóa `tc12`, `FR17_GET_TC12` |

### Nhóm 2 — State Transitions trên Số Lượt Dùng & Vòng Đời CRUD (`FR17-GET-TC13` – `FR17-GET-TC21`)

| TC ID | Trạng thái (`usage/max` / CRUD) | Tham chiếu | DB Seed (Trạng thái đầu) | Request (`GET /api/coupons`) | Expected Result | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR17-GET-TC13` | `S0 (0/1)` Chưa sử dụng | `FR-17`, `FR-09` (C5) | Admin `tc13`, User `tc13_u1`; Coupon `FR17_GET_TC13` (`max=1`); `0` lượt dùng | JWT Admin `tc13` | `200 OK`; danh sách chứa `FR17_GET_TC13`; DB `usage=0` không đổi | Xóa `tc13`, `tc13_u1`, `FR17_GET_TC13` |
| `FR17-GET-TC14` | `S1 (1/1)` Hết lượt | `FR-17`, `FR-09` (C5) | Admin `tc14`, User `tc14_u1`; Coupon `FR17_GET_TC14` (`max=1`); seed `1` lượt dùng | JWT Admin `tc14` | `200 OK`; mã đã hết lượt vẫn hiển thị cho Admin; DB `usage=1` | Xóa usage, `tc14`, `tc14_u1`, `FR17_GET_TC14` |
| `FR17-GET-TC15` | `S1 (1/2)` Dùng một phần | `FR-17`, `FR-09` (C5) | Admin `tc15`, User `tc15_u1`; Coupon `FR17_GET_TC15` (`max=2`); seed `1` lượt dùng | JWT Admin `tc15` | `200 OK`; hiển thị `FR17_GET_TC15` (`max_uses_per_user=2`); DB `usage=1` | Xóa usage, `tc15`, `tc15_u1`, `FR17_GET_TC15` |
| `FR17-GET-TC16` | `S2 (2/2)` Hết lượt đa lần | `FR-17`, `FR-09` (C5) | Admin `tc16`, User `tc16_u1`; Coupon `FR17_GET_TC16` (`max=2`); seed `2` lượt dùng | JWT Admin `tc16` | `200 OK`; hiển thị `FR17_GET_TC16` (`max_uses_per_user=2`); DB `usage=2` | Xóa usage, `tc16`, `tc16_u1`, `FR17_GET_TC16` |
| `FR17-GET-TC17` | `S3 (3/2)` Vượt ngưỡng | `FR-17`, `FR-09` (C5) | Admin `tc17`, User `tc17_u1`; Coupon `FR17_GET_TC17` (`max=2`); seed `3` lượt dùng | JWT Admin `tc17` | `200 OK`; xử lý an toàn trạng thái bất thường `3/2`, không lỗi `500`; DB `usage=3` | Xóa usage, `tc17`, `tc17_u1`, `FR17_GET_TC17` |
| `FR17-GET-TC18` | Đa người dùng (`A: 1/2`, `B: 2/2`) | `FR-17`, `FR-09` (C5) | Admin `tc18`, User `tc18_u1` (1 lượt), User `tc18_u2` (2 lượt); Coupon `FR17_GET_TC18` (`max=2`) | JWT Admin `tc18` | `200 OK`; `FR17_GET_TC18` xuất hiện **đúng 1 lần** (không trùng lặp dòng do JOIN) | Xóa usage, `tc18`, `tc18_u1/u2`, `FR17_GET_TC18` |
| `FR17-GET-TC19` | Idempotency (Chỉ đọc) | `FR-17`, HTTP GET | Admin `tc19`, User `tc19_u1`; Coupon `FR17_GET_TC19` (`max=2`); seed `1` lượt dùng | JWT Admin `tc19` | `200 OK`; `GET /api/coupons` không làm thay đổi `coupon_usage` (`usage` vẫn `= 1`) | Xóa usage, `tc19`, `tc19_u1`, `FR17_GET_TC19` |
| `FR17-GET-TC20` | Hậu xóa (Post-delete) | `FR-17` (CRUD) | Admin `tc20`; *(Không seed mã `FR17_GET_TC20_DELETED` trong DB)* | JWT Admin `tc20` | `200 OK`; mã `FR17_GET_TC20_DELETED` không xuất hiện trong mảng trả về | Xóa `tc20` |
| `FR17-GET-TC21` | Lô đa trạng thái (3 mã) | `FR-17`, §5.2 | Admin `tc21`; 3 mã cô lập: `ACTIVE` (`active=1`, `2099`), `INACTIVE` (`active=0`), `EXPIRED` (`2020-01-01`) | JWT Admin `tc21` | `200 OK`; cả 3 mã (`ACTIVE`, `INACTIVE`, `EXPIRED`) đều xuất hiện đầy đủ & chính xác | Xóa `tc21`, 3 mã `FR17_GET_TC21_*` |

### Nhóm 3 — Security Testing (`FR-12`, `SEC-01` – `SEC-07`) (`FR17-GET-TC22` – `FR17-GET-TC30`)

| TC ID | Kỹ thuật bảo mật | Tham chiếu | Mục tiêu | DB Seed (Độc lập) | Request (`GET /api/coupons`) | Expected Result | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR17-GET-TC22` | Thiếu `Authorization` header | `FR-12`, `SEC-02`, `server.js:100` | Từ chối truy cập ẩn danh không có JWT | Coupon `FR17_GET_TC22` | Không gửi header `Authorization` | `401 Unauthorized`; trả `{ error }` | Xóa `FR17_GET_TC22` |
| `FR17-GET-TC23` | `Bearer` token rỗng | `FR-12`, `SEC-02`, `server.js:100` | Từ chối header sai định dạng `Authorization: Bearer ` | Coupon `FR17_GET_TC23` | `Authorization: Bearer ` (rỗng) | `401 Unauthorized`; trả `{ error }` | Xóa `FR17_GET_TC23` |
| `FR17-GET-TC24` | JWT sai chữ ký | `FR-12`, `SEC-02`, `server.js:105` | Từ chối JWT bị giả mạo chữ ký bằng khóa sai | Admin `tc24`; Coupon `FR17_GET_TC24` | JWT `tc24` ký bằng secret sai | `401`/`403`; trả `{ error }` | Xóa `tc24`, `FR17_GET_TC24` |
| `FR17-GET-TC25` | JWT đã hết hạn | `FR-12`, `SEC-02`, `server.js:105` | Từ chối JWT quá thời hạn `exp` | Admin `tc25`; Coupon `FR17_GET_TC25` | JWT `tc25` đã hết hạn (`exp` trong quá khứ) | `401`/`403`; trả `{ error }` | Xóa `tc25`, `FR17_GET_TC25` |
| `FR17-GET-TC26` | Giả mạo JWT `alg: none` | `FR-12`, `SEC-02`, `server.js:105` | Từ chối token không ký có header `{"alg":"none"}` | Admin `tc26`; Coupon `FR17_GET_TC26` | JWT giả mạo `alg: none` cho `tc26` | `401`/`403`; trả `{ error }` | Xóa `tc26`, `FR17_GET_TC26` |
| `FR17-GET-TC27` | Leo thang đặc quyền (Role `user`) | `FR-12`, `FR-17`, `SEC-03`, §5.2 | Người dùng thường (`role='user'`) không được phép gọi API chỉ dành cho Admin | User `tc27` (`role='user'`); Coupon `FR17_GET_TC27` | JWT hợp lệ của User `tc27` (`role='user'`) | `403 Forbidden`; trả `{ error }` *(phát hiện lỗi SUT thiếu kiểm tra `req.user.role === 'admin'`)* | Xóa `tc27`, `FR17_GET_TC27` |
| `FR17-GET-TC28` | SQL Injection trên query param | `SEC-05`, `server.js:357` | Payload `?search=' OR '1'='1' --` không gây lỗi SQL/`500` và không hỏng bảng `coupons` | Admin `tc28`; Coupon `FR17_GET_TC28` | JWT Admin `tc28`; `?search=' OR '1'='1' --` | `200`/`400` (không `500`, không lộ `SQLITE_`); bảng `coupons` còn nguyên vẹn | Xóa `tc28`, `FR17_GET_TC28` |
| `FR17-GET-TC29` | XSS Payload trong `code` | `SEC-04` | Mã chứa `<script>alert(1)</script>` được trả về an toàn dưới dạng JSON | Admin `tc29`; Coupon `FR17_GET_TC29_<script>alert(1)</script>` | JWT Admin `tc29` | `200 OK`; `Content-Type: application/json` (không render HTML), mã được serialize an toàn | Xóa `tc29`, coupon XSS |
| `FR17-GET-TC30` | Chống lộ dữ liệu nhạy cảm | `SEC-01` | Phản hồi không được rò rỉ `password`, `SECRET_KEY`, `reset_token`, `SQLITE_` | Admin `tc30` (`password="SecretAdminPass30!"`); Coupon `FR17_GET_TC30` | JWT Admin `tc30` | `200 OK`; body không chứa chuỗi nhạy cảm hay thông tin nội bộ DB | Xóa `tc30`, `FR17_GET_TC30` |

### Nhóm 4 — Schema Validation & Protocol (`FR17-GET-TC31` – `FR17-GET-TC35`)

| TC ID | Kỹ thuật | Tham chiếu | Mục tiêu | DB Seed (Độc lập) | Request (`GET /api/coupons`) | Expected Result | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR17-GET-TC31` | Schema Validation (`200 OK`) | §5.2, `database.js:28-46` | Kiểm tra JSON Schema mảng `200 OK` khớp đầy đủ 8 cột của bảng `coupons` | Admin `tc31`; Coupon `FR17_GET_TC31` (`percent`, `10`, `min=200000`, `max=2`) | JWT Admin `tc31` | `200 OK`; khớp schema `couponList200` (`id`, `code`, `type`, `discount_value`, `min_order_amount`, `expired_at`, `is_active`, `max_uses_per_user`) | Xóa `tc31`, `FR17_GET_TC31` |
| `FR17-GET-TC32` | Strict Data Types | §5.2, `database.js:28-46` | Kiểm tra kiểu dữ liệu nghiêm ngặt từng trường (`integer`, `string`, `enum`, `number`, `0\|1`, `>=1`) | Admin `tc32`; Coupon `FR17_GET_TC32` (`fixed`, `35000`, `min=250000`, `max=3`) | JWT Admin `tc32` | `200 OK`; khớp schema `couponListStrictTypes200` với kiểu dữ liệu chặt chẽ | Xóa `tc32`, `FR17_GET_TC32` |
| `FR17-GET-TC33` | Schema Validation (`401`) | `server.js:103`, `SEC-02` | Kiểm tra JSON Schema lỗi `401 Unauthorized` (`{ error: string }`) | *(Không cần seed)* | Không gửi `Authorization` | `401 Unauthorized`; khớp schema `apiError` (`{ error: string }`) | Không cần |
| `FR17-GET-TC34` | Schema Validation (`403`) | `server.js:106`, `FR-12`, `SEC-02` | Kiểm tra JSON Schema lỗi `403 Forbidden` (`{ error: string }`) khi chữ ký JWT sai | Admin `tc34` | JWT `tc34` sai chữ ký | `403 Forbidden`; khớp schema `apiError` (`{ error: string }`) | Xóa `tc34` |
| `FR17-GET-TC35` | Protocol & Toàn vẹn SUT Default | §5.2, `database.js:90-100` | Kiểm tra header `Content-Type: application/json` và 4 mã mặc định của SUT vẫn nguyên vẹn | Admin `tc35`; Coupon `FR17_GET_TC35` (`percent`, `5`, `min=50000`) | JWT Admin `tc35` | `200 OK`; `Content-Type: application/json`; chứa `FR17_GET_TC35` và đủ `SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED` (`tableIntact: true`) | Xóa `tc35`, `FR17_GET_TC35` |

---

## Chi tiết 35 Test Cases — API 3B: `POST /api/admin/coupons`

### Nhóm 1 — Domain Partitioning & BVA (`FR17-POST-TC01` – `FR17-POST-TC16`)

| TC ID | Kỹ thuật | Tham chiếu | Mục tiêu | DB Seed (Độc lập) | Request (`POST /api/admin/coupons`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR17-POST-TC01` | DP (Valid `percent`) | `FR-17`, §6.4 | Tạo mã giảm giá `percent` hợp lệ (`15%`, `min=200000`, `max=1`) | Admin `fr17_post_tc01` | JWT Admin; `{"code":"FR17_POST_TC01","type":"percent","discount_value":15,"min_order_amount":200000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `200`/`201` `{ message, id }`; DB có dòng `FR17_POST_TC01` khớp đúng các trường & `is_active=1` | Xóa `fr17_post_tc01`, `FR17_POST_TC01` |
| `FR17-POST-TC02` | DP (Valid `fixed`) | `FR-17`, §6.4 | Tạo mã giảm giá `fixed` hợp lệ (`50000`, `min=300000`, `max=2`) | Admin `fr17_post_tc02` | JWT Admin; `{"code":"FR17_POST_TC02","type":"fixed","discount_value":50000,"min_order_amount":300000,"expired_at":"2099-12-31","max_uses_per_user":2}` | `200`/`201` `{ message, id }`; DB có dòng `FR17_POST_TC02` khớp đúng các trường & `is_active=1` | Xóa `fr17_post_tc02`, `FR17_POST_TC02` |
| `FR17-POST-TC03` | DP (Missing `code`) | `FR-17`, §6.4 | Từ chối tạo mã khi thiếu trường bắt buộc `code` | Admin `fr17_post_tc03` | JWT Admin; `{"type":"percent","discount_value":10,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `400 Bad Request` `{ error }`; không chèn dòng `code IS NULL` vào bảng `coupons` | Xóa `fr17_post_tc03` |
| `FR17-POST-TC04` | DP (Empty `code = ""`) | `FR-17`, §6.4 | Từ chối tạo mã khi `code` là chuỗi rỗng `""` | Admin `fr17_post_tc04` | JWT Admin; `{"code":"","type":"percent","discount_value":10,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `400 Bad Request` `{ error }`; DB không chèn mã rỗng `""` | Xóa `fr17_post_tc04`, `""` |
| `FR17-POST-TC05` | BVA (`code` min len = 1) | `FR-17`, §6.4 | Biên hợp lệ độ dài ngắn nhất `code = "P"` (1 ký tự) | Admin `fr17_post_tc05` | JWT Admin; `{"code":"P","type":"fixed","discount_value":10000,"min_order_amount":50000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `200`/`201` `{ message, id }`; DB lưu mã `"P"` với `is_active=1` | Xóa `fr17_post_tc05`, `"P"` |
| `FR17-POST-TC06` | DP (Invalid `type`) | `FR-17`, §6.4 | Từ chối `type = "cashback"` không nằm trong `{"percent","fixed"}` | Admin `fr17_post_tc06` | JWT Admin; `{"code":"FR17_POST_TC06","type":"cashback","discount_value":10,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `400 Bad Request` `{ error }`; DB không chèn `FR17_POST_TC06` | Xóa `fr17_post_tc06`, `FR17_POST_TC06` |
| `FR17-POST-TC07` | DP (Missing `type`) | `FR-17`, §6.4 | Từ chối tạo mã khi thiếu trường bắt buộc `type` | Admin `fr17_post_tc07` | JWT Admin; `{"code":"FR17_POST_TC07","discount_value":15,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `400 Bad Request` `{ error }`; DB không chèn `FR17_POST_TC07` | Xóa `fr17_post_tc07`, `FR17_POST_TC07` |
| `FR17-POST-TC08` | BVA (`discount_value = 0`) | `FR-17`, §6.4 | Biên không hợp lệ `discount_value = 0` (phải `> 0`) | Admin `fr17_post_tc08` | JWT Admin; `{"code":"FR17_POST_TC08","type":"percent","discount_value":0,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `400 Bad Request` `{ error }`; DB không chèn `FR17_POST_TC08` | Xóa `fr17_post_tc08`, `FR17_POST_TC08` |
| `FR17-POST-TC09` | DP (`discount_value < 0`) | `FR-17`, §6.4 | Giá trị âm không hợp lệ `discount_value = -10` | Admin `fr17_post_tc09` | JWT Admin; `{"code":"FR17_POST_TC09","type":"fixed","discount_value":-10,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `400 Bad Request` `{ error }`; DB không chèn `FR17_POST_TC09` | Xóa `fr17_post_tc09`, `FR17_POST_TC09` |
| `FR17-POST-TC10` | BVA (`discount_value = 1`) | `FR-17`, §6.4 | Biên dưới hợp lệ nhỏ nhất `discount_value = 1` (dương nhỏ nhất) | Admin `fr17_post_tc10` | JWT Admin; `{"code":"FR17_POST_TC10","type":"percent","discount_value":1,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `200`/`201` `{ message, id }`; DB lưu `discount_value = 1` | Xóa `fr17_post_tc10`, `FR17_POST_TC10` |
| `FR17-POST-TC11` | BVA (`percent = 100`) | `FR-17`, §6.4 | Biên trên hợp lệ tối đa cho `percent`: `discount_value = 100` | Admin `fr17_post_tc11` | JWT Admin; `{"code":"FR17_POST_TC11","type":"percent","discount_value":100,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `200`/`201` `{ message, id }`; DB lưu `discount_value = 100` | Xóa `fr17_post_tc11`, `FR17_POST_TC11` |
| `FR17-POST-TC12` | BVA (`percent = 101`) | `FR-17`, §6.4 | Vượt biên trên cho `percent`: `discount_value = 101` (> 100%) | Admin `fr17_post_tc12` | JWT Admin; `{"code":"FR17_POST_TC12","type":"percent","discount_value":101,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":1}` | `400 Bad Request` `{ error }`; DB không chèn `FR17_POST_TC12` | Xóa `fr17_post_tc12`, `FR17_POST_TC12` |
| `FR17-POST-TC13` | BVA (`min_order_amount = 0`) | `FR-17`, §6.4 | Biên dưới hợp lệ `min_order_amount = 0` | Admin `fr17_post_tc13` | JWT Admin; `{"code":"FR17_POST_TC13","type":"fixed","discount_value":20000,"min_order_amount":0,"expired_at":"2099-12-31","max_uses_per_user":1}` | `200`/`201` `{ message, id }`; DB lưu `min_order_amount = 0` | Xóa `fr17_post_tc13`, `FR17_POST_TC13` |
| `FR17-POST-TC14` | BVA (`min_order_amount = -1`) | `FR-17`, §6.4 | Dưới biên 0: `min_order_amount = -1` | Admin `fr17_post_tc14` | JWT Admin; `{"code":"FR17_POST_TC14","type":"fixed","discount_value":20000,"min_order_amount":-1,"expired_at":"2099-12-31","max_uses_per_user":1}` | `400 Bad Request` `{ error }`; DB không chèn `FR17_POST_TC14` | Xóa `fr17_post_tc14`, `FR17_POST_TC14` |
| `FR17-POST-TC15` | DP (Invalid `expired_at`) | `FR-17`, §6.4 | Chuỗi ngày hết hạn sai định dạng `expired_at = "not-a-valid-date"` | Admin `fr17_post_tc15` | JWT Admin; `{"code":"FR17_POST_TC15","type":"percent","discount_value":10,"min_order_amount":100000,"expired_at":"not-a-valid-date","max_uses_per_user":1}` | `400 Bad Request` `{ error }`; DB không chèn `FR17_POST_TC15` | Xóa `fr17_post_tc15`, `FR17_POST_TC15` |
| `FR17-POST-TC16` | BVA (`max_uses_per_user = 0`) | `FR-17`, `server.js:474` | Dưới biên min=1: `max_uses_per_user = 0` (phát hiện lỗi ép mặc định `\|\| 1`) | Admin `fr17_post_tc16` | JWT Admin; `{"code":"FR17_POST_TC16","type":"percent","discount_value":10,"min_order_amount":100000,"expired_at":"2099-12-31","max_uses_per_user":0}` | `400 Bad Request` `{ error }`; không được ép thành `1`, DB không chèn `FR17_POST_TC16` | Xóa `fr17_post_tc16`, `FR17_POST_TC16` |

### Nhóm 2 — State Transitions trên Vòng đời CRUD & Số Lượt Dùng (`FR17-POST-TC17` – `FR17-POST-TC22`)

| TC ID | Chuyển trạng thái | Tham chiếu | DB Seed (Trạng thái đầu) | Request (`POST /api/admin/coupons`) | Expected Result (API + DB Post-condition) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR17-POST-TC17` | `NonExistent -> Active (0/1)` | `FR-17`, `FR-09` (C5) | Admin `fr17_post_tc17`; *(Chưa có coupon)* | JWT Admin; tạo `FR17_POST_TC17` (`percent`, `10%`, `max=1`) | `200`/`201`; DB `couponExists=true`, `is_active=1`, `max_uses_per_user=1`, `usageCountByCoupon=0` | Xóa `fr17_post_tc17`, `FR17_POST_TC17` |
| `FR17-POST-TC18` | `NonExistent -> Active (0/5)` | `FR-17`, `FR-09` (C5) | Admin `fr17_post_tc18`; *(Chưa có coupon)* | JWT Admin; tạo `FR17_POST_TC18` (`fixed`, `30000`, `max=5`) | `200`/`201`; DB `couponExists=true`, `is_active=1`, `max_uses_per_user=5`, `usageCountByCoupon=0` | Xóa `fr17_post_tc18`, `FR17_POST_TC18` |
| `FR17-POST-TC19` | Duplicate ở trạng thái `Active (0/1)` | `FR-17`, `database.js:31` | Admin `fr17_post_tc19`; Coupon `FR17_POST_TC19` (`fixed`, `50000`, `min=200000`, `active=1`, `max=1`, `usage=0`) | JWT Admin; tạo trùng `code="FR17_POST_TC19"` (`percent`, `25%`, `max=3`) | `409`/`400` `{ error }`; giữ nguyên toàn bộ dữ liệu gốc (`fixed`, `50000`, `min=200000`, `max=1`) | Xóa `fr17_post_tc19`, `FR17_POST_TC19` |
| `FR17-POST-TC20` | Duplicate ở trạng thái `Exhausted (1/1)` | `FR-17`, `FR-09` (C5) | Admin `fr17_post_tc20`, Buyer `fr17_post_tc20_buyer`; Coupon `FR17_POST_TC20` (`fixed`, `40000`, `max=1`); `usage=1` | JWT Admin; tạo trùng `code="FR17_POST_TC20"` (`percent`, `20%`, `max=5`) | `409`/`400` `{ error }`; giữ nguyên coupon gốc và bảo toàn `coupon_usage` (`count=1`) | Xóa usage, 2 users, `FR17_POST_TC20` |
| `FR17-POST-TC21` | Duplicate ở trạng thái `Inactive (is_active=0)` | `FR-17`, `database.js:31` | Admin `fr17_post_tc21`; Coupon `FR17_POST_TC21` (`fixed`, `30000`, `is_active=0`, `max=1`) | JWT Admin; tạo trùng `code="FR17_POST_TC21"` (`percent`, `15%`, `max=2`) | `409`/`400` `{ error }`; trạng thái `is_active` vẫn giữ nguyên `0` | Xóa `fr17_post_tc21`, `FR17_POST_TC21` |
| `FR17-POST-TC22` | `NonExistent -> Expired` (Rejected) | `FR-17`, `FR-09` (C2) | Admin `fr17_post_tc22`; *(Chưa có coupon)* | JWT Admin; tạo `FR17_POST_TC22` với ngày quá khứ `expired_at="2020-01-01"` | `400 Bad Request` `{ error }`; không cho phép tạo mã đã hết hạn sẵn, DB `couponExists=false` | Xóa `fr17_post_tc22`, `FR17_POST_TC22` |

### Nhóm 3 — Security Testing (`FR17-POST-TC23` – `FR17-POST-TC30`)

| TC ID | Bảo mật | Tham chiếu | Mục tiêu | DB Seed | Request (`POST /api/admin/coupons`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR17-POST-TC23` | Missing JWT | `FR-12`, `SEC-02`, §6 | Từ chối request không gửi header `Authorization` | Admin `fr17_post_tc23` | **Không có** `Authorization`; body hợp lệ (`FR17_POST_TC23`) | `401 Unauthorized` `{ error }`; DB không chèn `FR17_POST_TC23` | Xóa `fr17_post_tc23`, `FR17_POST_TC23` |
| `FR17-POST-TC24` | Invalid JWT Signature | `FR-12`, `SEC-02` | Từ chối JWT bị giả mạo chữ ký | Admin `fr17_post_tc24` | `Authorization: Bearer <tampered_jwt>`; body hợp lệ (`FR17_POST_TC24`) | `401`/`403` `{ error }`; DB không chèn `FR17_POST_TC24` | Xóa `fr17_post_tc24`, `FR17_POST_TC24` |
| `FR17-POST-TC25` | Expired JWT | `FR-12`, `SEC-02` | Từ chối JWT đã hết hạn (`exp < now`) | Admin `fr17_post_tc25` | `Authorization: Bearer <expired_jwt>`; body hợp lệ (`FR17_POST_TC25`) | `401`/`403` `{ error }`; DB không chèn `FR17_POST_TC25` | Xóa `fr17_post_tc25`, `FR17_POST_TC25` |
| `FR17-POST-TC26` | Role Escalation (`role='user'`) | `FR-12`, `SEC-03`, §6 | User thường (`role='user'`) có JWT hợp lệ gọi API tạo mã Admin | User `fr17_post_tc26` (`role='user'`) | JWT `fr17_post_tc26` (`user`); body hợp lệ (`FR17_POST_TC26`) | `403 Forbidden` `{ error }`; chặn leo thang đặc quyền, DB **không** chèn `FR17_POST_TC26` | Xóa `fr17_post_tc26`, `FR17_POST_TC26` |
| `FR17-POST-TC27` | SQL Injection (`code`) | `SEC-05`, `FR-17` | Chèn payload SQLi `FR17_POST_TC27'; DROP TABLE coupons; --` vào `code` | Admin `fr17_post_tc27` | JWT Admin; `code="FR17_POST_TC27'; DROP TABLE coupons; --"` | Không lỗi `500` (`400` hoặc `200`/`201` an toàn qua parameterized query); bảng `coupons` còn nguyên vẹn (`tableIntact=true`) | Xóa `fr17_post_tc27`, mã SQLi |
| `FR17-POST-TC28` | XSS (`code`) | `SEC-04`, `FR-17` | Chèn payload XSS `FR17_POST_TC28<script>alert(1)</script>` vào `code` | Admin `fr17_post_tc28` | JWT Admin; `code="FR17_POST_TC28<script>alert(1)</script>"` | `400 Bad Request` (hoặc phản hồi `application/json` không phản chiếu HTML `<script>` thô); DB không chèn mã XSS | Xóa `fr17_post_tc28`, mã XSS |
| `FR17-POST-TC29` | Mass Assignment | `SEC-06`, `FR-17` | Gửi thêm trường cấm `id: 99999`, `is_active: 0`, `role: "admin"` trong body | Admin `fr17_post_tc29` | JWT Admin; body hợp lệ (`FR17_POST_TC29`) kèm `id:99999`, `is_active:0`, `role:"admin"` | `200`/`201`; server bỏ qua các trường cấm: bản ghi trong DB có `id !== 99999` và `is_active = 1` | Xóa `fr17_post_tc29`, `FR17_POST_TC29` |
| `FR17-POST-TC30` | Sensitive Data / SQLite Error Exposure | `SEC-01`, `server.js:477` | Kiểm tra lỗi trùng `code` không lộ `SQLITE_CONSTRAINT`, `password`, `SECRET_KEY` và không trả `500` | Admin `fr17_post_tc30` (`SecretAdminPass30!`); Coupon `FR17_POST_TC30` | JWT Admin; tạo trùng `code="FR17_POST_TC30"` | `400`/`409` (**không** `500`); response không chứa `SQLITE_CONSTRAINT`, `password`, `SECRET_KEY` | Xóa `fr17_post_tc30`, `FR17_POST_TC30` |

### Nhóm 4 — Schema Validation & Protocol (`FR17-POST-TC31` – `FR17-POST-TC35`)

| TC ID | Loại Schema | Tham chiếu | DB Seed | Request (`POST /api/admin/coupons`) | Expected Schema & Assertions | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR17-POST-TC31` | `200`/`201` Success Schema | `api_specification.md` §6.4 | Admin `fr17_post_tc31` | JWT Admin; body hợp lệ (`FR17_POST_TC31`, `percent`, `20%`, `max=2`) | `200`/`201`, `application/json`; khớp `createCouponSuccess200` (`{ message: string, id: integer > 0 }`) | Xóa `fr17_post_tc31`, `FR17_POST_TC31` |
| `FR17-POST-TC32` | `400`/`409` Error Schema | `api_specification.md` §6.4 | Admin `fr17_post_tc32`; Coupon `FR17_POST_TC32` | JWT Admin; tạo trùng `code="FR17_POST_TC32"` | `400`/`409`, `application/json`; khớp `apiError` (`{ error: string }`), không chứa `id`/`message` | Xóa `fr17_post_tc32`, `FR17_POST_TC32` |
| `FR17-POST-TC33` | `401`/`403` Unauthorized Schema | `api_specification.md` §6, `SEC-02` | Admin `fr17_post_tc33` | **Không có** `Authorization`; body hợp lệ (`FR17_POST_TC33`) | `401`/`403`, `application/json`; khớp `apiError` (`{ error: string }`), DB không chèn `FR17_POST_TC33` | Xóa `fr17_post_tc33`, `FR17_POST_TC33` |
| `FR17-POST-TC34` | Type Safety (String cho số) | `api_specification.md` §6.4 | Admin `fr17_post_tc34` | JWT Admin; `discount_value="not_a_number"`, `min_order_amount="abc"` | `400 Bad Request`, `application/json`; khớp `apiError` (`{ error: string }`), DB không chèn `FR17_POST_TC34` | Xóa `fr17_post_tc34`, `FR17_POST_TC34` |
| `FR17-POST-TC35` | Empty JSON Body `{}` | `api_specification.md` §6.4 | Admin `fr17_post_tc35` | JWT Admin; `{}` | `400 Bad Request`, `application/json`; khớp `apiError` (`{ error: string }`), không chèn dòng `NULL` vào DB | Xóa `fr17_post_tc35` |

---

## Chi tiết 35 Test Cases — API 3C: `DELETE /api/admin/coupons/:id`

### Tổng quan Phân bổ Kỹ thuật Kiểm thử — `DELETE /api/admin/coupons/:id` (35 Test Cases)

| # | Nhóm kỹ thuật | Số lượng | Mã Test Cases | Mục tiêu bao phủ |
| :---: | --- | :---: | --- | --- |
| 1 | **Domain Partitioning & BVA** | **12** | `FR17-DEL-TC01` – `FR17-DEL-TC12` | Phân vùng hợp lệ (`percent`, `fixed`, `is_active=0`, hết hạn `2020-01-01`, thuộc tính biên `min=0, max=1, discount=1`, cô lập xóa đúng 1 mã trong 2 mã) và không hợp lệ/biên trên path param `:id` (`999999`, `0`, `-1`, `"abc"`, `"1.5"`, `INT32_MAX = 2147483647`). |
| 2 | **State Transitions (Số lượt dùng & Vòng đời CRUD)** | **9** | `FR17-DEL-TC13` – `FR17-DEL-TC21` | Xóa mã tại các trạng thái lượt dùng: `S0 (0/1)`, `S1 (1/1)`, `S1 (1/2)`, `S2 (2/2)`, `S3 (3/2)`, đa người dùng (`User A: 1/2`, `User B: 2/2`), cô lập dữ liệu lượt dùng giữa 2 mã (`A` và `B`), `Deleted -> Delete Again` (ID `888888` trả `404`), và tính nhất quán bảng `coupons` sau xóa (`max_uses=5, usage=0`). |
| 3 | **Security Testing (`FR-12`, `SEC-01`–`SEC-07`)** | **9** | `FR17-DEL-TC22` – `FR17-DEL-TC30` | Kiểm tra `SEC-02` (thiếu `Authorization`, `Bearer ` rỗng, JWT sai chữ ký, JWT hết hạn, giả mạo `alg: none`), chống leo thang đặc quyền `role='user'` (`FR-12`, `SEC-03`), SQL Injection trên `:id` (`1%20OR%201=1`, `SEC-05`), XSS trên `:id` (`<script>alert(1)</script>`, `SEC-04`), và chống lộ thông tin nhạy cảm (`SEC-01`). |
| 4 | **Schema Validation & Protocol** | **5** | `FR17-DEL-TC31` – `FR17-DEL-TC35` | Kiểm tra JSON Schema khớp `api_specification.md` §6.4 cho `200 OK` (`{ message: string }`), `404 Not Found` (`{ error: string }`), `401 Unauthorized` (`{ error: string }`), `403 Forbidden` (`{ error: string }`), và khả năng xử lý sạch request `DELETE` có kèm JSON body bất ngờ `{"force": true}`. |
| | **Tổng `DELETE /api/admin/coupons/:id`** | **35** | **`FR17-DEL-TC01` – `FR17-DEL-TC35`** | |

---

### Nhóm 1 — Domain Partitioning & BVA (`FR17-DEL-TC01` – `FR17-DEL-TC12`)

| TC ID | Kỹ thuật | Tham chiếu | Mục tiêu | DB Seed (Độc lập) | Request (`DELETE /api/admin/coupons/:id`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR17-DEL-TC01` | DP (Valid `percent`) | `FR-17`, `FR-12`, §6.4, `server.js:483-488` | Xóa mã giảm giá `percent` đang hoạt động | Admin `del_tc01`; Coupon `FR17_DEL_TC01` (`percent`, `15`, `min=200000`, `2099-12-31`, `active=1`, `max=1`) | JWT Admin `del_tc01`; `DELETE /api/admin/coupons/<id>` | `200 OK`, `{"message":"Coupon deleted"}`; DB `couponExists(FR17_DEL_TC01) === false` | Xóa admin `del_tc01` (và mã nếu còn) |
| `FR17-DEL-TC02` | DP (Valid `fixed`) | `FR-17`, `FR-12`, §6.4, `server.js:483-488` | Xóa mã giảm giá `fixed` đang hoạt động | Admin `del_tc02`; Coupon `FR17_DEL_TC02` (`fixed`, `50000`, `min=300000`, `2099-12-31`, `active=1`, `max=1`) | JWT Admin `del_tc02`; `DELETE /api/admin/coupons/<id>` | `200 OK`, `{"message":"Coupon deleted"}`; DB `couponExists(FR17_DEL_TC02) === false` | Xóa admin `del_tc02` |
| `FR17-DEL-TC03` | DP (Valid `is_active=0`) | `FR-17`, §6.4, `server.js:483-488` | Xóa mã giảm giá đã bị vô hiệu hóa (`is_active = 0`) | Admin `del_tc03`; Coupon `FR17_DEL_TC03` (`percent`, `10`, `min=100000`, `2099-12-31`, `active=0`, `max=1`) | JWT Admin `del_tc03`; `DELETE /api/admin/coupons/<id>` | `200 OK`, `{"message":"Coupon deleted"}`; DB `couponExists(FR17_DEL_TC03) === false` | Xóa admin `del_tc03` |
| `FR17-DEL-TC04` | DP (Valid Expired) | `FR-17`, §6.4, `server.js:483-488` | Xóa mã giảm giá đã hết hạn (`expired_at = 2020-01-01`) | Admin `del_tc04`; Coupon `FR17_DEL_TC04` (`fixed`, `25000`, `min=100000`, `2020-01-01`, `active=1`, `max=1`) | JWT Admin `del_tc04`; `DELETE /api/admin/coupons/<id>` | `200 OK`, `{"message":"Coupon deleted"}`; DB `couponExists(FR17_DEL_TC04) === false` | Xóa admin `del_tc04` |
| `FR17-DEL-TC05` | BVA (Biên thuộc tính dưới) | `FR-17`, `database.js:29-38` | Xóa mã có giá trị biên tối thiểu (`min_order_amount=0`, `max_uses_per_user=1`, `discount_value=1`) | Admin `del_tc05`; Coupon `FR17_DEL_TC05` (`percent`, `1`, `min=0`, `2099-12-31`, `active=1`, `max=1`) | JWT Admin `del_tc05`; `DELETE /api/admin/coupons/<id>` | `200 OK`, `{"message":"Coupon deleted"}`; DB `couponExists(FR17_DEL_TC05) === false` | Xóa admin `del_tc05` |
| `FR17-DEL-TC06` | DP (ID không tồn tại) | `FR-17`, §6.4 | Xóa `:id = 999999` không có trong bảng `coupons` | Admin `del_tc06`; *(Không seed coupon)* | JWT Admin `del_tc06`; `DELETE /api/admin/coupons/999999` | `404 Not Found`; trả `{ error }` | Xóa admin `del_tc06` |
| `FR17-DEL-TC07` | BVA (`:id = 0`) | `FR-17`, `database.js:30` | Giá trị biên `:id = 0` (AUTOINCREMENT bắt đầu từ `1`) | Admin `del_tc07` | JWT Admin `del_tc07`; `DELETE /api/admin/coupons/0` | `400 Bad Request` hoặc `404 Not Found`; trả `{ error }` | Xóa admin `del_tc07` |
| `FR17-DEL-TC08` | BVA (`:id = -1`) | `FR-17`, `database.js:30` | Giá trị biên âm `:id = -1` | Admin `del_tc08` | JWT Admin `del_tc08`; `DELETE /api/admin/coupons/-1` | `400 Bad Request` hoặc `404 Not Found`; trả `{ error }` | Xóa admin `del_tc08` |
| `FR17-DEL-TC09` | DP (ID không phải số) | `FR-17`, §6.4 | Định dạng `:id = "abc"` không hợp lệ | Admin `del_tc09` | JWT Admin `del_tc09`; `DELETE /api/admin/coupons/abc` | `400 Bad Request`; trả `{ error }` | Xóa admin `del_tc09` |
| `FR17-DEL-TC10` | DP (ID số thực) | `FR-17`, `database.js:30` | Định dạng `:id = "1.5"` không phải số nguyên | Admin `del_tc10` | JWT Admin `del_tc10`; `DELETE /api/admin/coupons/1.5` | `400 Bad Request`; trả `{ error }` | Xóa admin `del_tc10` |
| `FR17-DEL-TC11` | BVA (`INT32_MAX`) | `FR-17`, §6.4 | Biên trên số nguyên 32-bit `:id = 2147483647` (không tồn tại) | Admin `del_tc11` | JWT Admin `del_tc11`; `DELETE /api/admin/coupons/2147483647` | `404 Not Found`; trả `{ error }` | Xóa admin `del_tc11` |
| `FR17-DEL-TC12` | DP (Cô lập xóa mục tiêu) | `FR-17`, `server.js:484` | Seed 2 mã (`A`, `B`), xóa `A` không được ảnh hưởng tới `B` | Admin `del_tc12`; Coupon `FR17_DEL_TC12_A`, `FR17_DEL_TC12_B` | JWT Admin `del_tc12`; `DELETE /api/admin/coupons/<id A>` | `200 OK`; DB `FR17_DEL_TC12_A === false`, `FR17_DEL_TC12_B === true` | Xóa admin `del_tc12`, `FR17_DEL_TC12_B` |

---

### Nhóm 2 — State Transitions trên Số Lượt Dùng & Vòng Đời CRUD (`FR17-DEL-TC13` – `FR17-DEL-TC21`)

| TC ID | Trạng thái (`usage/max`) | Tham chiếu | DB Seed (Trạng thái đầu) | Request (`DELETE /api/admin/coupons/:id`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR17-DEL-TC13` | `S0 (0/1) -> Deleted` | `FR-17`, `FR-09` (C5) | Admin `del_tc13`; Coupon `FR17_DEL_TC13` (`max=1`); `usage=0` | JWT Admin `del_tc13`; `DELETE /api/admin/coupons/<id>` | `200 OK`; DB `couponExists(FR17_DEL_TC13) === false` | Xóa admin `del_tc13` |
| `FR17-DEL-TC14` | `S1 (1/1) -> Deleted` | `FR-17`, `FR-09` (C5), `database.js:28-46` | Admin `del_tc14`, User `u1`; Coupon `FR17_DEL_TC14` (`max=1`); `usage(u1)=1` | JWT Admin `del_tc14`; `DELETE /api/admin/coupons/<id>` | `200 OK`; xóa sạch mã đã hết lượt (`1/1`), DB `couponExists === false` | Xóa usage, admin, user `u1` |
| `FR17-DEL-TC15` | `S1 (1/2) -> Deleted` | `FR-17`, `FR-09` (C5), `database.js:28-46` | Admin `del_tc15`, User `u1`; Coupon `FR17_DEL_TC15` (`max=2`); `usage(u1)=1` | JWT Admin `del_tc15`; `DELETE /api/admin/coupons/<id>` | `200 OK`; xóa mã đang dùng dở (`1/2`), DB `couponExists === false` | Xóa usage, admin, user `u1` |
| `FR17-DEL-TC16` | `S2 (2/2) -> Deleted` | `FR-17`, `FR-09` (C5), `database.js:28-46` | Admin `del_tc16`, User `u1`; Coupon `FR17_DEL_TC16` (`max=2`); `usage(u1)=2` | JWT Admin `del_tc16`; `DELETE /api/admin/coupons/<id>` | `200 OK`; xóa mã multi-use đã cạn lượt (`2/2`), DB `couponExists === false` | Xóa usage, admin, user `u1` |
| `FR17-DEL-TC17` | `S3 (3/2) -> Deleted` | `FR-17`, `FR-09` (C5), `database.js:28-46` | Admin `del_tc17`, User `u1`; Coupon `FR17_DEL_TC17` (`max=2`); `usage(u1)=3` | JWT Admin `del_tc17`; `DELETE /api/admin/coupons/<id>` | `200 OK`; xóa mã ở trạng thái vượt ngưỡng (`3/2`), DB `couponExists === false` | Xóa usage, admin, user `u1` |
| `FR17-DEL-TC18` | Đa User (`A:1/2`, `B:2/2`) `-> Deleted` | `FR-17`, `FR-09` (C5), `database.js:28-46` | Admin `del_tc18`, User A (`u1`), User B (`u2`); Coupon `FR17_DEL_TC18` (`max=2`); `u1=1, u2=2` | JWT Admin `del_tc18`; `DELETE /api/admin/coupons/<id>` | `200 OK`; xóa mã có nhiều user sử dụng, DB `couponExists === false` | Xóa usage, admin, 2 users |
| `FR17-DEL-TC19` | Cô lập lượt dùng (`A` xóa, `B` giữ) | `FR-17`, `FR-09` (C5), `database.js:28-46` | Admin `del_tc19`, User `u1`; Coupon A (`usage=1`), Coupon B (`usage=1`) | JWT Admin `del_tc19`; `DELETE /api/admin/coupons/<id A>` | `200 OK`; `A === false`, `B === true`, DB `usage(B, u1) === 1` nguyên vẹn | Xóa usage, admin, user `u1`, Coupon B |
| `FR17-DEL-TC20` | `Deleted -> Delete Again` | `FR-17`, §6.4 | Admin `del_tc20`; *(ID `888888` không tồn tại / đã bị xóa)* | JWT Admin `del_tc20`; `DELETE /api/admin/coupons/888888` | `404 Not Found`; xóa lặp lại ID đã xóa trả `{ error }` | Xóa admin `del_tc20` |
| `FR17-DEL-TC21` | `S0 (0/5) -> Deleted` & DB Consistency | `FR-17`, `database.js:28-46` | Admin `del_tc21`; Coupon `FR17_DEL_TC21` (`max=5`); `usage=0` | JWT Admin `del_tc21`; `DELETE /api/admin/coupons/<id>` | `200 OK`; DB `couponExists === false`, `tableIntact === true` | Xóa admin `del_tc21` |

---

### Nhóm 3 — Security Testing (`FR-12`, `SEC-01`–`SEC-07`) (`FR17-DEL-TC22` – `FR17-DEL-TC30`)

| TC ID | Bảo mật | Tham chiếu | Mục tiêu | DB Seed | Request (`DELETE /api/admin/coupons/:id`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR17-DEL-TC22` | Missing JWT | `FR-12`, `SEC-02`, §6, `server.js:483` | Gọi API không có header `Authorization` | Coupon `FR17_DEL_TC22` | **Không có** `Authorization`; `DELETE /api/admin/coupons/<id>` | `401 Unauthorized`; DB `couponExists(FR17_DEL_TC22) === true` | Xóa `FR17_DEL_TC22` |
| `FR17-DEL-TC23` | Malformed Bearer | `FR-12`, `SEC-02`, `server.js:100-103` | Header `Authorization: Bearer ` rỗng token | Coupon `FR17_DEL_TC23` | `Authorization: Bearer `; `DELETE /api/admin/coupons/<id>` | `401 Unauthorized`; DB `couponExists(FR17_DEL_TC23) === true` | Xóa `FR17_DEL_TC23` |
| `FR17-DEL-TC24` | Invalid JWT Signature | `FR-12`, `SEC-02`, `server.js:105-106` | JWT bị sửa chữ ký không hợp lệ | Admin `del_tc24`; Coupon `FR17_DEL_TC24` | `Authorization: Bearer <tampered_jwt>`; `DELETE /api/admin/coupons/<id>` | `403`/`401`; DB `couponExists(FR17_DEL_TC24) === true` | Xóa admin `del_tc24`, `FR17_DEL_TC24` |
| `FR17-DEL-TC25` | Expired JWT | `FR-12`, `SEC-02`, `server.js:105-106` | JWT có `exp` đã hết hạn trong quá khứ | Admin `del_tc25`; Coupon `FR17_DEL_TC25` | `Authorization: Bearer <expired_jwt>`; `DELETE /api/admin/coupons/<id>` | `403`/`401`; DB `couponExists(FR17_DEL_TC25) === true` | Xóa admin `del_tc25`, `FR17_DEL_TC25` |
| `FR17-DEL-TC26` | Forged `alg: none` JWT | `FR-12`, `SEC-02`, `server.js:105-106` | Token giả mạo không chữ ký (`alg: "none"`) | Admin `del_tc26`; Coupon `FR17_DEL_TC26` | `Authorization: Bearer <alg_none_jwt>`; `DELETE /api/admin/coupons/<id>` | `403`/`401`; DB `couponExists(FR17_DEL_TC26) === true` | Xóa admin `del_tc26`, `FR17_DEL_TC26` |
| `FR17-DEL-TC27` | Role Escalation (`role='user'`) | `FR-12`, `SEC-03`, §6, `server.js:483` | Người dùng thường (`role='user'`) có JWT hợp lệ gọi API xóa của Admin | User `del_tc27` (`role='user'`); Coupon `FR17_DEL_TC27` | JWT User `del_tc27`; `DELETE /api/admin/coupons/<id>` | `403 Forbidden`; chặn leo thang đặc quyền, DB `couponExists(FR17_DEL_TC27) === true` | Xóa user `del_tc27`, `FR17_DEL_TC27` |
| `FR17-DEL-TC28` | SQL Injection (`:id`) | `SEC-05`, `server.js:484` | Payload `1%20OR%201=1` trên `:id` không được xóa hàng loạt | Admin `del_tc28`; Coupon `FR17_DEL_TC28` | JWT Admin `del_tc28`; `DELETE /api/admin/coupons/1%20OR%201=1` | `400`/`404`; `FR17_DEL_TC28 === true`, dữ liệu mặc định & bảng `coupons` nguyên vẹn (`tableIntact === true`) | Xóa admin `del_tc28`, `FR17_DEL_TC28` |
| `FR17-DEL-TC29` | XSS Payload (`:id`) | `SEC-04` | Payload `%3Cscript%3Ealert(1)%3C%2Fscript%3E` trên `:id` | Admin `del_tc29` | JWT Admin `del_tc29`; `DELETE /api/admin/coupons/%3Cscript%3Ealert(1)%3C%2Fscript%3E` | `400`/`404`; `Content-Type: application/json`, không phản chiếu thẻ `<script>` HTML thô | Xóa admin `del_tc29` |
| `FR17-DEL-TC30` | Sensitive Data Exposure | `SEC-01`, `server.js:483-488` | Response không được rò rỉ `password`, `SECRET_KEY`, `reset_token`, `SQLITE_` | Admin `del_tc30` (`SecretAdminPass30!`); Coupon `FR17_DEL_TC30` | JWT Admin `del_tc30`; `DELETE /api/admin/coupons/<id>` | `200 OK`; body sạch, không chứa chuỗi nhạy cảm; DB `couponExists(FR17_DEL_TC30) === false` | Xóa admin `del_tc30` |

---

### Nhóm 4 — Schema Validation & Protocol (`FR17-DEL-TC31` – `FR17-DEL-TC35`)

| TC ID | Loại Schema / Giao thức | Tham chiếu | DB Seed | Request (`DELETE /api/admin/coupons/:id`) | Expected Schema & Assertions | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR17-DEL-TC31` | `200 OK` Success Schema | `api_specification.md` §6.4, `server.js:486` | Admin `del_tc31`; Coupon `FR17_DEL_TC31` | JWT Admin `del_tc31`; `DELETE /api/admin/coupons/<id>` | Khớp `deleteCouponSuccess200`: `{ message: string }`, `Content-Type: application/json`; DB `couponExists === false` | Xóa admin `del_tc31` |
| `FR17-DEL-TC32` | `404 Not Found` Error Schema | `api_specification.md` §6.4 | Admin `del_tc32` | JWT Admin `del_tc32`; `DELETE /api/admin/coupons/999998` | Khớp `apiError`: `{ error: string }`, `Content-Type: application/json` | Xóa admin `del_tc32` |
| `FR17-DEL-TC33` | `401 Unauthorized` Error Schema | `server.js:103`, §6 | Coupon `FR17_DEL_TC33` | Không JWT; `DELETE /api/admin/coupons/<id>` | Khớp `apiError`: `{ error: string }`, `Content-Type: application/json`; DB `couponExists === true` | Xóa `FR17_DEL_TC33` |
| `FR17-DEL-TC34` | `403 Forbidden` Error Schema | `server.js:106`, §6 | Admin `del_tc34`; Coupon `FR17_DEL_TC34` | JWT sai chữ ký; `DELETE /api/admin/coupons/<id>` | Khớp `apiError`: `{ error: string }`, `Content-Type: application/json`; DB `couponExists === true` | Xóa admin `del_tc34`, `FR17_DEL_TC34` |
| `FR17-DEL-TC35` | DELETE kèm JSON Body bất ngờ | `api_specification.md` §6.4, `server.js:483-488` | Admin `del_tc35`; Coupon `FR17_DEL_TC35` | JWT Admin `del_tc35`; `DELETE /api/admin/coupons/<id>` với body `{"force": true}` | `200 OK`; xử lý sạch, xóa đúng `FR17_DEL_TC35` (`couponExists === false`), khớp `deleteCouponSuccess200` | Xóa admin `del_tc35` |

---

### JSON Schemas Kiểm định — `DELETE /api/admin/coupons/:id`

#### `deleteCouponSuccess200` (`200 OK`)

```json
{
  "type": "object",
  "required": ["message"],
  "properties": {
    "message": { "type": "string", "minLength": 1 }
  },
  "additionalProperties": false
}
```

#### `apiError` (`400` / `401` / `403` / `404`)

```json
{
  "type": "object",
  "required": ["error"],
  "properties": {
    "error": { "type": "string", "minLength": 1 }
  },
  "additionalProperties": false
}
```

---

## 7. Đặc tả JSON Schemas (Draft-07 — Khớp `api_specification.md` §5.2 & §6.4)

### 7.1 `GET /api/coupons` — `200 OK` (`couponList200`)
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "array",
  "items": {
    "type": "object",
    "required": ["id", "code", "type", "discount_value", "min_order_amount", "expired_at", "is_active", "max_uses_per_user"],
    "properties": {
      "id": { "type": "integer", "minimum": 1 },
      "code": { "type": "string", "minLength": 1 },
      "type": { "type": "string", "enum": ["percent", "fixed"] },
      "discount_value": { "type": "number", "exclusiveMinimum": 0 },
      "min_order_amount": { "type": "number", "minimum": 0 },
      "expired_at": { "type": "string", "minLength": 1 },
      "is_active": { "type": "integer", "enum": [0, 1] },
      "max_uses_per_user": { "type": "integer", "minimum": 1 }
    },
    "additionalProperties": false
  }
}
```

### 7.2 `POST /api/admin/coupons` — `200 OK / 201 Created` (`createCouponSuccess`)
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["message", "id"],
  "properties": {
    "message": { "type": "string", "minLength": 1 },
    "id": { "type": "integer", "minimum": 1 }
  },
  "additionalProperties": false
}
```

### 7.3 `DELETE /api/admin/coupons/:id` — `200 OK` (`deleteCouponSuccess`)
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["message"],
  "properties": {
    "message": { "type": "string", "minLength": 1 }
  },
  "additionalProperties": false
}
```

### 7.4 Phản hồi Lỗi Chuẩn — `400 / 401 / 403 / 404 / 409` (`apiError`)
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["error"],
  "properties": {
    "error": { "type": "string", "minLength": 1 }
  },
  "additionalProperties": false
}
```
