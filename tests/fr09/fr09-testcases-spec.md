# Đặc tả 80 Test Cases — API 2 (`FR-09`: Mã Giảm Giá / Discount Coupons)

| Thông tin | Giá trị |
| --- | --- |
| **Feature ID** | `FR-09` — Mã Giảm Giá (Discount Coupons) |
| **Endpoints** | 1. `POST /api/apply-coupon` (`http://localhost:3000/api/apply-coupon`)<br>2. `POST /api/coupon-usage` (`http://localhost:3000/api/coupon-usage`) |
| **Số lượng Test Cases** | **80** (**40** cho `POST /api/apply-coupon`: `FR09-AC-TC01` – `FR09-AC-TC40` + **40** cho `POST /api/coupon-usage`: `FR09-CU-TC01` – `FR09-CU-TC40`; gồm **70 AI-generated** đã Audit `100% VALID` + **10 Sinh viên bổ sung**) |
| **Nguồn đặc tả** | `eshop-sut/api_specification.md` §5.1; `eshop-sut/README.md` §4 (`FR-09`: C1–C5), §6 (`FR-17`) & §9 (`SEC-01` – `SEC-07`); `eshop-sut/backend/server.js` (dòng 363–454) |
| **Dữ liệu chuẩn hóa** | [fr09-testdata.json](fr09-testdata.json) |
| **Script DB Test Data** | [fr09-db-manager.js](fr09-db-manager.js) |
| **Header định danh** | `X-Student-Id: 23120352` (bắt buộc gắn qua Pre-request Script khi thực thi) |

---

## 1. Tổng quan Phân bổ Kỹ thuật Kiểm thử

### 1.1 API 2A — `POST /api/apply-coupon` (40 Test Cases = 35 AI + 5 Extended)

| # | Nhóm kỹ thuật | Số lượng | Mã Test Cases | Mục tiêu bao phủ |
| :---: | --- | :---: | --- | --- |
| 1 | **Domain Partitioning & BVA** | **15** | `FR09-AC-TC01` – `FR09-AC-TC15` | Phân vùng hợp lệ/không hợp lệ và giá trị biên trên `code` (tồn tại, `is_active=0`, rỗng, độ dài min=1), `type` (`percent`/`fixed`), `discount_value` (1%, 10%, 100%, fixed > total), `min_order_amount` (`0`, `min-1`, `=min`, `min+1`), `total_amount` (dương, âm, biên ngưỡng), `expired_at` (`now-60s`, `now+60s`), và **giá trị kết quả** (`discount_amount`, `final_amount = 0`, `final_amount >= 0`). |
| 2 | **State Transitions (Số lượt dùng `C5`)** | **7** | `FR09-AC-TC16` – `FR09-AC-TC22` | Chuyển trạng thái số lượt dùng `usage_count` so với `max_uses_per_user`: `0/1`, `1/1`, `0/2`, `1/2`, `2/2`, `3/2`, và cô lập lượt dùng giữa 2 user khác nhau trên cùng 1 mã. |
| 3 | **Security Testing (`SEC-01`–`SEC-07`)** | **8** | `FR09-AC-TC23` – `FR09-AC-TC30` | Kiểm tra `C4` & `SEC-02` (thiếu JWT, JWT sai chữ ký, JWT hết hạn), chống bypass `C5` khi bỏ `user_id`, chống IDOR mạo danh `user_id` người khác (`SEC-02`/`SEC-03`), SQL Injection trên `code` (`SEC-05`), XSS trên `code` (`SEC-04`), không lộ dữ liệu nhạy cảm (`SEC-01`). |
| 4 | **Schema Validation & Protocol** | **5** | `FR09-AC-TC31` – `FR09-AC-TC35` | Kiểm tra JSON Schema khớp `api_specification.md` §5.1 cho `200 OK` (`percent` & `fixed`: `discount_amount`, `final_amount`), `400 Bad Request`, `404 Not Found`, và an toàn kiểu dữ liệu (`total_amount` chuỗi không phải số). |
| 5 | **Extended (Sinh viên bổ sung — `ID 9`)** | **5** | `FR09-AC-TC36` – `FR09-AC-TC40` | Chuẩn hóa `code` (hoa/thường & khoảng trắng), thiếu `total_amount` & biên `total_amount = 0`, ưu tiên lỗi đa điều kiện (`C2` + `C3`), tính Idempotent khi gọi lặp lại trước Checkout, Malformed JSON / sai `Content-Type` (`text/plain`). |
| | **Tổng `POST /api/apply-coupon`** | **40** | **`FR09-AC-TC01` – `FR09-AC-TC40`** | |

### 1.2 API 2B — `POST /api/coupon-usage` (40 Test Cases = 35 AI + 5 Extended)

| # | Nhóm kỹ thuật | Số lượng | Mã Test Cases | Mục tiêu bao phủ |
| :---: | --- | :---: | --- | --- |
| 1 | **Domain Partitioning & BVA** | **12** | `FR09-CU-TC01` – `FR09-CU-TC12` | Phân vùng hợp lệ (`percent`/`fixed`, role `user`/`admin`, `max_uses_per_user=5`) và không hợp lệ/biên trên `coupon_id` (không tồn tại `999999`, mã `is_active=0`, mã hết hạn `2020-01-01`, `0`, `-1`, số thực `1.5`, `INT32_MAX`, thiếu trường `{}`, `null`). |
| 2 | **State Transitions (Số lượt dùng `C5`)** | **9** | `FR09-CU-TC13` – `FR09-CU-TC21` | Chuyển trạng thái ghi nhận lượt dùng trực tiếp trên bảng `coupon_usage`: `0/1 -> 1/1`, `1/1 -> Blocked`, `0/2 -> 1/2 -> 2/2 -> Blocked`, `2/3 -> 3/3 -> Blocked`, cô lập đa user và cô lập đa coupon. |
| 3 | **Security Testing (`SEC-01`–`SEC-07`)** | **9** | `FR09-CU-TC22` – `FR09-CU-TC30` | Kiểm tra `SEC-02` & `C4` (thiếu header, `Bearer` rỗng, JWT sai chữ ký, JWT hết hạn, giả mạo `alg: none`), chống IDOR/Mass Assignment `user_id` trong body (`SEC-02`/`SEC-03`), SQLi (`SEC-05`), XSS (`SEC-04`), chống lộ thông tin nhạy cảm (`SEC-01`). |
| 4 | **Schema Validation & Protocol** | **5** | `FR09-CU-TC31` – `FR09-CU-TC35` | Kiểm tra JSON Schema cho `200 OK` (`{ message }`), `401 Unauthorized`, `403 Forbidden`, sai kiểu dữ liệu `coupon_id` (object), và tính toàn vẹn `used_at`/`role` trước extra fields (`SEC-06`). |
| 5 | **Extended (Sinh viên bổ sung — `ID 9`)** | **5** | `FR09-CU-TC36` – `FR09-CU-TC40` | Race Condition / TOCTOU (gửi song song 5 requests khi `0/1`), ép kiểu ngầm trên `coupon_id` (`true`, `[1]`, `"1"`), Orphaned JWT (user đã bị xóa), sai `Content-Type` (`text/plain`) / body rỗng gây `req.body === undefined`, đồng bộ luồng liên API (`apply-coupon` → `coupon-usage` → `apply-coupon`). |
| | **Tổng `POST /api/coupon-usage`** | **40** | **`FR09-CU-TC01` – `FR09-CU-TC40`** | |

---

## 2. Nguyên tắc Quản lý Test Data Độc Lập (Direct SQLite)

1. **Mỗi test case sở hữu test data riêng biệt (100% cô lập):**
   - Toàn bộ **70 test cases** sử dụng **71 bản ghi `users` duy nhất** (`fr09_ac_tc<NN>@fr09test.local`, `fr09_cu_tc<NN>@fr09test.local`, 0 trùng lặp) và **56 bản ghi `coupons` duy nhất** (`FR09_AC_TC<NN>`, `FR09_CU_TC<NN>`, kèm mã biên 1 ký tự `"A"` cho `FR09-AC-TC06`, 0 trùng lặp).
   - Mọi bản ghi `coupon_usage` tiền điều kiện (**21 dòng**) đều được dựng gắn đúng cặp `(coupon_id, user_id)` của riêng test case đó.
2. **Không gửi chuỗi HTTP request để tạo điều kiện:**
   - Script [fr09-db-manager.js](fr09-db-manager.js) tương tác trực tiếp với `eshop-sut/backend/database.sqlite` (tái sử dụng `sqlite3` sẵn có của backend) để chèn thẳng `users`, `coupons` (tính động `expired_at = now ± 60s` cho biên thời gian), và đúng số dòng `coupon_usage` (`0`, `1`, `2`, `3`).
   - Nhờ đó mọi test case chạy **hoàn toàn độc lập**, không phụ thuộc thứ tự chạy, không cần gọi trước `POST /api/register`, `POST /api/admin/coupons` hay lặp lại `POST /api/coupon-usage`.
3. **Bảo vệ dữ liệu mặc định của SUT & Dọn dẹp triệt để:**
   - Script khóa cứng danh sách bảo vệ: `PROTECTED_EMAILS = ['admin@eshop.com', 'test@eshop.com']` và `PROTECTED_COUPON_CODES = ['SAVE10', 'BIGBUY', 'VIP100', 'EXPIRED']`.
   - Lệnh `cleanup` xóa sạch `coupon_usage` → `coupons` → `users` của FR-09 (hỗ trợ lọc `--tc` hoặc `--api`), trả CSDL về nguyên trạng sau khi chạy.

### Lệnh sử dụng Script DB

```bash
# 1. Seed toàn bộ test data độc lập cho cả 70 TCs (sau khi SUT backend đã khởi động)
node submission/tests/fr09/fr09-db-manager.js seed

# Hoặc seed riêng cho từng API / từng TC cụ thể:
node submission/tests/fr09/fr09-db-manager.js seed --api apply-coupon
node submission/tests/fr09/fr09-db-manager.js seed --api coupon-usage
node submission/tests/fr09/fr09-db-manager.js seed --tc FR09-AC-TC17

# 2. Kiểm tra trạng thái bản ghi test và dữ liệu gốc SUT trong SQLite
node submission/tests/fr09/fr09-db-manager.js status

# 3. Đối chiếu hậu điều kiện DB sau khi chạy request
node submission/tests/fr09/fr09-db-manager.js verify --api coupon-usage
node submission/tests/fr09/fr09-db-manager.js verify --tc FR09-CU-TC14

# 4. Dọn dẹp toàn bộ (hoặc theo API / TC) sau khi kiểm thử xong
node submission/tests/fr09/fr09-db-manager.js cleanup
node submission/tests/fr09/fr09-db-manager.js cleanup --tc FR09-AC-TC17
```

---

## 3. Sơ đồ Chuyển Trạng Thái Số Lượt Dùng Mã Giảm Giá (`C5`)

```mermaid
stateDiagram-v2
    [*] --> S0_Unused : Seed usage_count = 0 (max = N)
    S0_Unused --> S0_Unused : POST /api/apply-coupon (200 OK, không tăng count)
    S0_Unused --> S1_Used1 : POST /api/coupon-usage (200 OK, count = 1)
    S1_Used1 --> S1_Used1 : apply-coupon (200 OK nếu 1 < N; 400 nếu N = 1)
    S1_Used1 --> S2_Used2 : POST /api/coupon-usage khi 1 < N (200 OK, count = 2)
    S1_Used1 --> S1_Used1 : POST /api/coupon-usage khi N = 1 (400 Blocked, count giữ 1)
    S2_Used2 --> S_Exhausted : Đạt count === N (N = 2 hoặc N = 3)
    S_Exhausted --> S_Exhausted : POST /api/apply-coupon (400 C5 Exhausted)
    S_Exhausted --> S_Exhausted : POST /api/coupon-usage (400 C5 Blocked, count không đổi)
```

---

## 4. Chi tiết 35 Test Cases — API 2A: `POST /api/apply-coupon`

### 4.1 Nhóm 1 — Domain Partitioning & BVA (`FR09-AC-TC01` – `FR09-AC-TC15`)

| TC ID | Kỹ thuật | Tham chiếu | Mục tiêu | DB Seed (Độc lập) | Request (`POST /api/apply-coupon`) | Expected Result | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR09-AC-TC01` | DP (Valid `percent`) | `FR-09` (C1–C5), §5.1 | Áp dụng mã `percent` 10% hợp lệ (`total > min`) | User `ac_tc01`; Coupon `FR09_AC_TC01` (`percent`, `10`, `min=300000`, `2099-12-31`, `active=1`, `max=1`) | JWT `ac_tc01`; `{"code":"FR09_AC_TC01","total_amount":500000,"user_id":<id>}` | `200 OK`; `discount_amount=50000`, `final_amount=450000`; DB `usage=0` | Xóa `ac_tc01`, `FR09_AC_TC01` |
| `FR09-AC-TC02` | DP (Valid `fixed`) | `FR-09` (C1–C5), §5.1 | Áp dụng mã `fixed` 50,000 ₫ hợp lệ (`total > min`) | User `ac_tc02`; Coupon `FR09_AC_TC02` (`fixed`, `50000`, `min=500000`, `2099-12-31`, `active=1`, `max=1`) | JWT `ac_tc02`; `{"code":"FR09_AC_TC02","total_amount":600000,"user_id":<id>}` | `200 OK`; `discount_amount=50000`, `final_amount=550000` | Xóa `ac_tc02`, `FR09_AC_TC02` |
| `FR09-AC-TC03` | DP (C1 Không tồn tại) | `FR-09` (C1) | Áp dụng mã không có trong CSDL | User `ac_tc03`; *(Không seed coupon)* | JWT `ac_tc03`; `{"code":"FR09_NON_EXISTENT_CODE","total_amount":500000,"user_id":<id>}` | `404 Not Found`; trả `{ error }` | Xóa `ac_tc03` |
| `FR09-AC-TC04` | DP (C1 `is_active=0`) | `FR-09` (C1) | Áp dụng mã tồn tại nhưng bị vô hiệu hóa (`is_active=0`) | User `ac_tc04`; Coupon `FR09_AC_TC04` (`fixed`, `50000`, `min=100000`, `active=0`) | JWT `ac_tc04`; `{"code":"FR09_AC_TC04","total_amount":500000,"user_id":<id>}` | `404`/`400`; từ chối mã không hoạt động | Xóa `ac_tc04`, `FR09_AC_TC04` |
| `FR09-AC-TC05` | DP (C1 Code rỗng) | `FR-09` (C1) | Trường `code` là chuỗi rỗng `""` | User `ac_tc05` | JWT `ac_tc05`; `{"code":"","total_amount":500000,"user_id":<id>}` | `400 Bad Request`; trả `{ error }` | Xóa `ac_tc05` |
| `FR09-AC-TC06` | BVA (`code` min len = 1) | `FR-09` (C1) | Mã hợp lệ ngắn nhất 1 ký tự (`"A"`) | User `ac_tc06`; Coupon `"A"` (`fixed`, `10000`, `min=100000`, `active=1`) | JWT `ac_tc06`; `{"code":"A","total_amount":200000,"user_id":<id>}` | `200 OK`; `discount_amount=10000`, `final_amount=190000` | Xóa `ac_tc06`, `"A"` |
| `FR09-AC-TC07` | BVA (`C3`: `min - 1`) | `FR-09` (C3) | `total_amount = 299,999` (`min_order_amount = 300,000`) | User `ac_tc07`; Coupon `FR09_AC_TC07` (`fixed`, `50000`, `min=300000`) | JWT `ac_tc07`; `{"code":"FR09_AC_TC07","total_amount":299999,"user_id":<id>}` | `400 Bad Request`; chưa đạt ngưỡng tối thiểu | Xóa `ac_tc07`, `FR09_AC_TC07` |
| `FR09-AC-TC08` | BVA (`C3`: `= min`) | `FR-09` (C3 `>=`) | `total_amount = 300,000` đúng bằng `min_order_amount = 300,000` | User `ac_tc08`; Coupon `FR09_AC_TC08` (`fixed`, `50000`, `min=300000`) | JWT `ac_tc08`; `{"code":"FR09_AC_TC08","total_amount":300000,"user_id":<id>}` | `200 OK`; `discount_amount=50000`, `final_amount=250000` (biên `>=`) | Xóa `ac_tc08`, `FR09_AC_TC08` |
| `FR09-AC-TC09` | BVA (`C3`: `min + 1`) | `FR-09` (C3, `percent`) | `total_amount = 300,001` với mã `percent` 10% (kết quả số lẻ) | User `ac_tc09`; Coupon `FR09_AC_TC09` (`percent`, `10`, `min=300000`) | JWT `ac_tc09`; `{"code":"FR09_AC_TC09","total_amount":300001,"user_id":<id>}` | `200 OK`; `discount_amount` ∈ `[30000, 30000.1]`, `final_amount = total - discount` | Xóa `ac_tc09`, `FR09_AC_TC09` |
| `FR09-AC-TC10` | BVA (`min=0`, `1%`) | `FR-09` (C3, `FR-17`) | Ngưỡng tối thiểu `0`, giảm `1%`, `total_amount = 1,000` | User `ac_tc10`; Coupon `FR09_AC_TC10` (`percent`, `1`, `min=0`) | JWT `ac_tc10`; `{"code":"FR09_AC_TC10","total_amount":1000,"user_id":<id>}` | `200 OK`; `discount_amount=10`, `final_amount=990` | Xóa `ac_tc10`, `FR09_AC_TC10` |
| `FR09-AC-TC11` | BVA (`total_amount < 0`) | `FR-09` (C3) | `total_amount = -100,000` âm khi `min_order_amount = 0` | User `ac_tc11`; Coupon `FR09_AC_TC11` (`fixed`, `10000`, `min=0`) | JWT `ac_tc11`; `{"code":"FR09_AC_TC11","total_amount":-100000,"user_id":<id>}` | `400 Bad Request`; từ chối tổng đơn hàng âm | Xóa `ac_tc11`, `FR09_AC_TC11` |
| `FR09-AC-TC12` | BVA (Output `final=0`, `100%`) | `FR-09` (Output BVA) | Giảm `100%` trên đơn `250,000` tạo `final_amount = 0` | User `ac_tc12`; Coupon `FR09_AC_TC12` (`percent`, `100`, `min=100000`) | JWT `ac_tc12`; `{"code":"FR09_AC_TC12","total_amount":250000,"user_id":<id>}` | `200 OK`; `discount_amount=250000`, `final_amount=0` | Xóa `ac_tc12`, `FR09_AC_TC12` |
| `FR09-AC-TC13` | BVA (Output Floor `fixed > total`) | `FR-09` (Output BVA) | Mã `fixed` `150,000` trên đơn `100,000` (`min=0`) | User `ac_tc13`; Coupon `FR09_AC_TC13` (`fixed`, `150000`, `min=0`) | JWT `ac_tc13`; `{"code":"FR09_AC_TC13","total_amount":100000,"user_id":<id>}` | `200 OK`; `final_amount >= 0` (không trả số tiền thanh toán âm) | Xóa `ac_tc13`, `FR09_AC_TC13` |
| `FR09-AC-TC14` | BVA (`C2`: `now - 60s`) | `FR-09` (C2) | Mã vừa hết hạn cách hiện tại 60 giây | User `ac_tc14`; Coupon `FR09_AC_TC14` (`fixed`, `20000`, `min=100000`, `expired_at=now-60s`) | JWT `ac_tc14`; `{"code":"FR09_AC_TC14","total_amount":200000,"user_id":<id>}` | `400 Bad Request`; mã đã hết hạn | Xóa `ac_tc14`, `FR09_AC_TC14` |
| `FR09-AC-TC15` | BVA (`C2`: `now + 60s`) | `FR-09` (C2) | Mã sắp hết hạn (còn 60 giây hiệu lực) | User `ac_tc15`; Coupon `FR09_AC_TC15` (`fixed`, `20000`, `min=100000`, `expired_at=now+60s`) | JWT `ac_tc15`; `{"code":"FR09_AC_TC15","total_amount":200000,"user_id":<id>}` | `200 OK`; `discount_amount=20000`, `final_amount=180000` | Xóa `ac_tc15`, `FR09_AC_TC15` |

### 4.2 Nhóm 2 — State Transitions trên Số Lượt Dùng (`FR09-AC-TC16` – `FR09-AC-TC22`)

| TC ID | Trạng thái (`usage/max`) | Tham chiếu | DB Seed (Trạng thái đầu) | Request (`POST /api/apply-coupon`) | Expected Result | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR09-AC-TC16` | `S0 (0/1) -> Eligible` | `FR-09` (C5) | User `ac_tc16`; Coupon `FR09_AC_TC16` (`max=1`); `usage=0` | JWT `ac_tc16`; `total_amount=400000`, `user_id=<id>` | `200 OK`; `discount_amount=50000`, `final_amount=350000` | Xóa user, coupon |
| `FR09-AC-TC17` | `S1 (1/1) -> Exhausted` | `FR-09` (C5) | User `ac_tc17`; Coupon `FR09_AC_TC17` (`max=1`); `usage=1` | JWT `ac_tc17`; `total_amount=400000`, `user_id=<id>` | `400 Bad Request`; thông báo đã đạt giới hạn lượt dùng | Xóa usage, user, coupon |
| `FR09-AC-TC18` | `S0 (0/2) -> Eligible` | `FR-09` (C5) | User `ac_tc18`; Coupon `FR09_AC_TC18` (`max=2`); `usage=0` | JWT `ac_tc18`; `total_amount=500000`, `user_id=<id>` | `200 OK`; `discount_amount=100000`, `final_amount=400000` | Xóa user, coupon |
| `FR09-AC-TC19` | `S1 (1/2) -> Last Use` | `FR-09` (C5, `max-1`) | User `ac_tc19`; Coupon `FR09_AC_TC19` (`max=2`); `usage=1` | JWT `ac_tc19`; `total_amount=500000`, `user_id=<id>` | `200 OK`; `discount_amount=100000`, `final_amount=400000` | Xóa usage, user, coupon |
| `FR09-AC-TC20` | `S2 (2/2) -> Exhausted` | `FR-09` (C5, `= max`) | User `ac_tc20`; Coupon `FR09_AC_TC20` (`max=2`); `usage=2` | JWT `ac_tc20`; `total_amount=500000`, `user_id=<id>` | `400 Bad Request`; đạt giới hạn `2/2` | Xóa usage, user, coupon |
| `FR09-AC-TC21` | `S3 (3/2) -> Over-Limit` | `FR-09` (C5, `max+1`) | User `ac_tc21`; Coupon `FR09_AC_TC21` (`max=2`); `usage=3` | JWT `ac_tc21`; `total_amount=500000`, `user_id=<id>` | `400 Bad Request`; vượt giới hạn vẫn bị chặn | Xóa usage, user, coupon |
| `FR09-AC-TC22` | Cô lập đa User (`A:1/1`, `B:0/1`) | `FR-09` (C5) | User A (`usage=1`), User B (`usage=0`); Coupon `FR09_AC_TC22` (`max=1`) | JWT `User B`; `total_amount=300000`, `user_id=<User B>` | `200 OK`; lượt dùng của User A không ảnh hưởng User B | Xóa usage, 2 users, coupon |

### 4.3 Nhóm 3 — Security Testing (`FR09-AC-TC23` – `FR09-AC-TC30`)

| TC ID | Bảo mật | Tham chiếu | Mục tiêu | DB Seed | Request (`POST /api/apply-coupon`) | Expected Result | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR09-AC-TC23` | Missing JWT (`C4`) | `FR-09` (C4), `SEC-02` | Gọi không có header `Authorization` | User `ac_tc23`; Coupon `FR09_AC_TC23` | **Không có** `Authorization`; body hợp lệ | `401 Unauthorized`; từ chối truy cập chưa xác thực | Xóa user, coupon |
| `FR09-AC-TC24` | Invalid JWT Signature | `FR-09` (C4), `SEC-02` | Gọi với JWT sai chữ ký | User `ac_tc24`; Coupon `FR09_AC_TC24` | `Authorization: Bearer <tampered_jwt>` | `401`/`403`; từ chối token giả mạo | Xóa user, coupon |
| `FR09-AC-TC25` | Expired JWT | `FR-09` (C4), `SEC-02` | Gọi với JWT đã hết hạn (`exp < now`) | User `ac_tc25`; Coupon `FR09_AC_TC25` | `Authorization: Bearer <expired_jwt>` | `401`/`403`; từ chối token hết hạn | Xóa user, coupon |
| `FR09-AC-TC26` | Bypass `C5` (Omit `user_id`) | `FR-09` (C4, C5), `SEC-02` | User đã hết lượt (`1/1`) bỏ trống `user_id` trong body | User `ac_tc26`; Coupon `FR09_AC_TC26` (`max=1`); `usage=1` | JWT `ac_tc26`; `{"code":"FR09_AC_TC26","total_amount":500000}` *(không gửi `user_id`)* | `400 Bad Request`; phải lấy `user_id` từ JWT để kiểm tra `C5` | Xóa usage, user, coupon |
| `FR09-AC-TC27` | IDOR (`user_id` Spoofing) | `FR-09` (C4, C5), `SEC-02`, `SEC-03` | User A (`1/1`) gửi JWT của A nhưng truyền `user_id` của User B (`0/1`) | User A (`usage=1`), User B (`usage=0`); Coupon `FR09_AC_TC27` | JWT `User A`; `{"code":"FR09_AC_TC27","total_amount":500000,"user_id":<User B>}` | `400`/`403`; phải kiểm tra theo `req.user.id` (User A), không cho mạo danh B | Xóa usage, 2 users, coupon |
| `FR09-AC-TC28` | SQL Injection (`code`) | `SEC-05` | Payload SQLi `' OR '1'='1' --` trên `code` | User `ac_tc28` | JWT `ac_tc28`; `{"code":"' OR '1'='1' --","total_amount":500000,"user_id":<id>}` | `404`/`400`; không bypass mã giảm giá, không lỗi `500` | Xóa user |
| `FR09-AC-TC29` | XSS (`code`) | `SEC-04` | Payload `<script>alert(1)</script>` trên `code` | User `ac_tc29` | JWT `ac_tc29`; `{"code":"<script>alert(1)</script>","total_amount":500000,"user_id":<id>}` | `404`/`400`; `Content-Type: application/json`, không phản chiếu HTML thô | Xóa user |
| `FR09-AC-TC30` | Sensitive Data Exposure | `SEC-01` | Response không lộ `password`, `SECRET_KEY`, `reset_token`, lỗi SQLite | User `ac_tc30` (`SecretPassword1!`); Coupon `FR09_AC_TC30` | JWT `ac_tc30`; body hợp lệ | `200 OK`; response không chứa bất kỳ chuỗi nhạy cảm nào | Xóa user, coupon |

### 4.4 Nhóm 4 — Schema Validation & Protocol (`FR09-AC-TC31` – `FR09-AC-TC35`)

| TC ID | Loại Schema | Tham chiếu | DB Seed | Request (`POST /api/apply-coupon`) | Expected Schema & Assertions | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR09-AC-TC31` | `200 OK` (`percent`) | `api_specification.md` §5.1 | User `ac_tc31`; Coupon `FR09_AC_TC31` (`percent`, `20%`) | JWT `ac_tc31`; `total_amount=500000` | Khớp `applyCouponSuccess200`: `discount_amount=100000`, `final_amount=400000` (số không âm) | Xóa user, coupon |
| `FR09-AC-TC32` | `200 OK` (`fixed`) | `api_specification.md` §5.1 | User `ac_tc32`; Coupon `FR09_AC_TC32` (`fixed`, `75000`) | JWT `ac_tc32`; `total_amount=500000` | Khớp `applyCouponSuccess200`: `discount_amount=75000`, `final_amount=425000` | Xóa user, coupon |
| `FR09-AC-TC33` | `400 Bad Request` | `api_specification.md` §5.1 | User `ac_tc33`; Coupon `FR09_AC_TC33` (`min=500000`) | JWT `ac_tc33`; `total_amount=100000` | Khớp `apiError`: `{ error: string }`, không chứa `discount_amount`/`final_amount` | Xóa user, coupon |
| `FR09-AC-TC34` | `404 Not Found` | `api_specification.md` §5.1 | User `ac_tc34` | JWT `ac_tc34`; `code="FR09_AC_TC34_UNKNOWN"` | Khớp `apiError`: `{ error: string }` | Xóa user |
| `FR09-AC-TC35` | Type Safety | `api_specification.md` §5.1 | User `ac_tc35`; Coupon `FR09_AC_TC35` | JWT `ac_tc35`; `total_amount="invalid_number"` | `400 Bad Request`; khớp `apiError`, không trả `NaN` hay `500` | Xóa user, coupon |

---

## 5. Chi tiết 35 Test Cases — API 2B: `POST /api/coupon-usage`

### 5.1 Nhóm 1 — Domain Partitioning & BVA (`FR09-CU-TC01` – `FR09-CU-TC12`)

| TC ID | Kỹ thuật | Tham chiếu | Mục tiêu | DB Seed (Độc lập) | Request (`POST /api/coupon-usage`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR09-CU-TC01` | DP (Valid `percent`, `user`) | `FR-09`, `server.js:444` | Ghi nhận lượt dùng cho mã `percent` hợp lệ với tài khoản `user` | User `cu_tc01` (`user`); Coupon `FR09_CU_TC01` (`percent`, `10%`, `max=1`) | JWT `cu_tc01`; `{"coupon_id":<id>}` | `200 OK` `{ "message": "Usage recorded" }`; DB `usage=1` | Xóa usage, user, coupon |
| `FR09-CU-TC02` | DP (Valid `fixed`, `admin`) | `FR-09`, `server.js:444` | Ghi nhận lượt dùng cho mã `fixed` hợp lệ với tài khoản `admin` | User `cu_tc02` (`admin`); Coupon `FR09_CU_TC02` (`fixed`, `50000`) | JWT `cu_tc02`; `{"coupon_id":<id>}` | `200 OK`; DB `usage=1` | Xóa usage, user, coupon |
| `FR09-CU-TC03` | DP (Valid `max=5`, `min=0`) | `FR-09` (C5), `server.js:444` | Ghi nhận lượt dùng cho mã `min_order_amount=0`, `max_uses_per_user=5` | User `cu_tc03`; Coupon `FR09_CU_TC03` (`min=0`, `max=5`) | JWT `cu_tc03`; `{"coupon_id":<id>}` | `200 OK`; DB `usage=1` | Xóa usage, user, coupon |
| `FR09-CU-TC04` | DP (`C1` Non-existent ID) | `FR-09` (C1) | Ghi lượt dùng với `coupon_id = 999999` không tồn tại | User `cu_tc04`; *(Không seed coupon)* | JWT `cu_tc04`; `{"coupon_id":999999}` | `404`/`400`; không chèn dòng rác vào `coupon_usage` (`count=0`) | Xóa usage, user |
| `FR09-CU-TC05` | DP (`C1` `is_active=0`) | `FR-09` (C1) | Ghi lượt dùng cho mã đang bị vô hiệu hóa (`is_active=0`) | User `cu_tc05`; Coupon `FR09_CU_TC05` (`is_active=0`) | JWT `cu_tc05`; `{"coupon_id":<id>}` | `400`/`404`; DB `usage=0` | Xóa usage, user, coupon |
| `FR09-CU-TC06` | DP (`C2` Expired) | `FR-09` (C2) | Ghi lượt dùng cho mã đã hết hạn (`expired_at = 2020-01-01`) | User `cu_tc06`; Coupon `FR09_CU_TC06` (`expired_at='2020-01-01'`) | JWT `cu_tc06`; `{"coupon_id":<id>}` | `400 Bad Request`; DB `usage=0` | Xóa usage, user, coupon |
| `FR09-CU-TC07` | BVA (`coupon_id = 0`) | `FR-09` (C1) | Biên không hợp lệ `coupon_id = 0` | User `cu_tc07` | JWT `cu_tc07`; `{"coupon_id":0}` | `400`/`404`; DB `usage=0` | Xóa usage, user |
| `FR09-CU-TC08` | BVA (`coupon_id = -1`) | `FR-09` (C1) | Biên âm `coupon_id = -1` | User `cu_tc08` | JWT `cu_tc08`; `{"coupon_id":-1}` | `400`/`404`; DB `usage=0` | Xóa usage, user |
| `FR09-CU-TC09` | BVA (`coupon_id = 1.5`) | `FR-09` (C1) | Số thập phân không nguyên `coupon_id = 1.5` | User `cu_tc09` | JWT `cu_tc09`; `{"coupon_id":1.5}` | `400 Bad Request`; DB `usage=0` | Xóa usage, user |
| `FR09-CU-TC10` | BVA (`INT32_MAX`) | `FR-09` (C1) | `coupon_id = 2147483647` không tồn tại | User `cu_tc10` | JWT `cu_tc10`; `{"coupon_id":2147483647}` | `404`/`400`; không lỗi `500`, DB `usage=0` | Xóa usage, user |
| `FR09-CU-TC11` | DP (Missing `coupon_id`) | `server.js:444` | Body rỗng `{}` thiếu `coupon_id` | User `cu_tc11` | JWT `cu_tc11`; `{}` | `400 Bad Request`; không chèn dòng `coupon_id = NULL` (`count=0`) | Xóa usage, user |
| `FR09-CU-TC12` | DP (`coupon_id = null`) | `server.js:444` | Trường `coupon_id` có giá trị `null` | User `cu_tc12` | JWT `cu_tc12`; `{"coupon_id":null}` | `400 Bad Request`; DB `usage=0` | Xóa usage, user |

### 5.2 Nhóm 2 — State Transitions trên Số Lượt Dùng (`FR09-CU-TC13` – `FR09-CU-TC21`)

| TC ID | Chuyển trạng thái | Tham chiếu | DB Seed (Trạng thái đầu) | Request (`POST /api/coupon-usage`) | Expected API + DB Post-condition | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR09-CU-TC13` | `S0 (0/1) -> S1 (1/1)` | `FR-09` (C5) | User `cu_tc13`; Coupon `FR09_CU_TC13` (`max=1`); `usage=0` | JWT `cu_tc13`; `{"coupon_id":<id>}` | `200 OK`; DB `count === 1`, `used_at` khác `NULL` | Xóa usage, user, coupon |
| `FR09-CU-TC14` | `S1 (1/1) -> Blocked` | `FR-09` (C5) | User `cu_tc14`; Coupon `FR09_CU_TC14` (`max=1`); `usage=1` | JWT `cu_tc14`; `{"coupon_id":<id>}` | `400 Bad Request`; chặn vượt `max=1`, DB giữ `count === 1` | Xóa usage, user, coupon |
| `FR09-CU-TC15` | `S0 (0/2) -> S1 (1/2)` | `FR-09` (C5) | User `cu_tc15`; Coupon `FR09_CU_TC15` (`max=2`); `usage=0` | JWT `cu_tc15`; `{"coupon_id":<id>}` | `200 OK`; DB `count === 1` | Xóa usage, user, coupon |
| `FR09-CU-TC16` | `S1 (1/2) -> S2 (2/2)` | `FR-09` (C5) | User `cu_tc16`; Coupon `FR09_CU_TC16` (`max=2`); `usage=1` | JWT `cu_tc16`; `{"coupon_id":<id>}` | `200 OK`; đạt đúng ngưỡng `2/2`, DB `count === 2` | Xóa usage, user, coupon |
| `FR09-CU-TC17` | `S2 (2/2) -> Blocked` | `FR-09` (C5) | User `cu_tc17`; Coupon `FR09_CU_TC17` (`max=2`); `usage=2` | JWT `cu_tc17`; `{"coupon_id":<id>}` | `400 Bad Request`; chặn lượt 3, DB giữ `count === 2` | Xóa usage, user, coupon |
| `FR09-CU-TC18` | `S2 (2/3) -> S3 (3/3)` | `FR-09` (C5) | User `cu_tc18`; Coupon `FR09_CU_TC18` (`max=3`); `usage=2` | JWT `cu_tc18`; `{"coupon_id":<id>}` | `200 OK`; ghi lượt cuối cùng, DB `count === 3` | Xóa usage, user, coupon |
| `FR09-CU-TC19` | `S3 (3/3) -> Blocked` | `FR-09` (C5) | User `cu_tc19`; Coupon `FR09_CU_TC19` (`max=3`); `usage=3` | JWT `cu_tc19`; `{"coupon_id":<id>}` | `400 Bad Request`; chặn lượt 4, DB giữ `count === 3` | Xóa usage, user, coupon |
| `FR09-CU-TC20` | Cô lập đa User (`A:1/1`, `B:0->1`) | `FR-09` (C5) | User A (`usage=1`), User B (`usage=0`); Coupon `FR09_CU_TC20` (`max=1`) | JWT `User B`; `{"coupon_id":<id>}` | `200 OK`; DB `User B === 1`, `User A` giữ nguyên `1` | Xóa usage, 2 users, coupon |
| `FR09-CU-TC21` | Cô lập đa Coupon (`C1:1/1`, `C2:0->1`) | `FR-09` (C5) | User `cu_tc21`; Coupon C1 (`usage=1`), Coupon C2 (`usage=0`) | JWT `cu_tc21`; `{"coupon_id":<C2 id>}` | `200 OK`; DB `C1 === 1`, `C2 === 1` | Xóa usage, user, 2 coupons |

### 5.3 Nhóm 3 — Security Testing (`FR09-CU-TC22` – `FR09-CU-TC30`)

| TC ID | Bảo mật | Tham chiếu | Mục tiêu | DB Seed | Request (`POST /api/coupon-usage`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR09-CU-TC22` | Missing JWT | `FR-09` (C4), `SEC-02` | Không có header `Authorization` | Coupon `FR09_CU_TC22` | **Không có** `Authorization`; `{"coupon_id":<id>}` | `401 Unauthorized`; DB `usage=0` | Xóa coupon |
| `FR09-CU-TC23` | Malformed Bearer | `SEC-02`, `server.js:100` | Header `Authorization: Bearer ` rỗng | Coupon `FR09_CU_TC23` | `Authorization: Bearer ` | `401 Unauthorized`; DB `usage=0` | Xóa coupon |
| `FR09-CU-TC24` | Invalid JWT Signature | `SEC-02`, `server.js:105` | JWT bị sửa chữ ký | User `cu_tc24`; Coupon `FR09_CU_TC24` | `Authorization: Bearer <tampered_jwt>` | `403`/`401`; DB `usage=0` | Xóa user, coupon |
| `FR09-CU-TC25` | Expired JWT | `SEC-02`, `server.js:105` | JWT có `exp` trong quá khứ | User `cu_tc25`; Coupon `FR09_CU_TC25` | `Authorization: Bearer <expired_jwt>` | `403`/`401`; DB `usage=0` | Xóa user, coupon |
| `FR09-CU-TC26` | JWT `alg: none` | `SEC-02` | Token giả mạo không chữ ký (`alg: "none"`) | User `cu_tc26`; Coupon `FR09_CU_TC26` | `Authorization: Bearer <alg_none_jwt>` | `403`/`401`; DB `usage=0` | Xóa user, coupon |
| `FR09-CU-TC27` | IDOR / Mass Assignment `user_id` | `SEC-02`, `SEC-03` | User A gửi JWT của A kèm `user_id` của User B trong body | User A, User B; Coupon `FR09_CU_TC27` | JWT `User A`; `{"coupon_id":<id>,"user_id":<User B>}` | `200 OK`; chỉ ghi cho `User A` (`count=1`), `User B` giữ `count=0` | Xóa usage, 2 users, coupon |
| `FR09-CU-TC28` | SQL Injection (`coupon_id`) | `SEC-05` | Payload `"1; DROP TABLE coupon_usage; --"` | User `cu_tc28` | JWT `cu_tc28`; `{"coupon_id":"1; DROP TABLE coupon_usage; --"}` | `400 Bad Request`; bảng nguyên vẹn, không lỗi `500`, DB `usage=0` | Xóa usage, user |
| `FR09-CU-TC29` | XSS (`coupon_id`) | `SEC-04` | Payload `"<script>alert(1)</script>"` | User `cu_tc29` | JWT `cu_tc29`; `{"coupon_id":"<script>alert(1)</script>"}` | `400 Bad Request`; JSON sạch không phản chiếu HTML, DB `usage=0` | Xóa usage, user |
| `FR09-CU-TC30` | Information Disclosure | `SEC-01` | Không lộ `password`, `SECRET_KEY`, `reset_token`, `SQLITE_` | User `cu_tc30` (`SecretPassword1!`); Coupon `FR09_CU_TC30` | JWT `cu_tc30`; `{"coupon_id":<id>}` | `200 OK`; response sạch, không lộ trường nhạy cảm | Xóa usage, user, coupon |

### 5.4 Nhóm 4 — Schema Validation & Protocol (`FR09-CU-TC31` – `FR09-CU-TC35`)

| TC ID | Loại Schema | Tham chiếu | DB Seed | Request (`POST /api/coupon-usage`) | Expected Schema & Assertions | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR09-CU-TC31` | `200 OK` | `server.js:451` | User `cu_tc31`; Coupon `FR09_CU_TC31` | JWT `cu_tc31`; `{"coupon_id":<id>}` | Khớp `couponUsageSuccess200`: `{ message: string }`, `Content-Type: application/json` | Xóa usage, user, coupon |
| `FR09-CU-TC32` | `401 Unauthorized` | `server.js:103` | Coupon `FR09_CU_TC32` | Không JWT; `{"coupon_id":<id>}` | Khớp `apiError`: `{ error: string }` | Xóa coupon |
| `FR09-CU-TC33` | `403 Forbidden` | `server.js:106` | User `cu_tc33`; Coupon `FR09_CU_TC33` | JWT sai chữ ký; `{"coupon_id":<id>}` | Khớp `apiError`: `{ error: string }` | Xóa user, coupon |
| `FR09-CU-TC34` | Type Safety (Object) | `server.js:444` | User `cu_tc34` | JWT `cu_tc34`; `{"coupon_id":{"id":1}}` | `400 Bad Request`; khớp `apiError`, DB `usage=0`, không lỗi `500` | Xóa usage, user |
| `FR09-CU-TC35` | Extra Fields / Timestamp | `SEC-06`, `server.js:444` | User `cu_tc35`; Coupon `FR09_CU_TC35` | JWT `cu_tc35`; `{"coupon_id":<id>,"used_at":"2000-01-01 00:00:00","role":"admin"}` | `200 OK`; DB `used_at !== '2000-01-01 00:00:00'`, `users.role === 'user'` | Xóa usage, user, coupon |

---

## 6. JSON Schemas Kiểm định (Khớp `api_specification.md` §5.1 & `server.js`)

### 6.1 `applyCouponSuccess200` (`POST /api/apply-coupon` — `200 OK`)

```json
{
  "type": "object",
  "required": ["discount_amount", "final_amount"],
  "properties": {
    "success": { "type": "boolean" },
    "coupon_id": { "type": "integer", "minimum": 1 },
    "discount_amount": { "type": "number", "minimum": 0 },
    "final_amount": { "type": "number", "minimum": 0 },
    "message": { "type": "string", "minLength": 1 }
  },
  "additionalProperties": false
}
```

### 6.2 `couponUsageSuccess200` (`POST /api/coupon-usage` — `200 OK`)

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

### 6.3 `apiError` (`400` / `401` / `403` / `404` cho cả 2 API)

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

## 7. Kết quả Human Audit — Bước 2 (`ID 8`) cho 70 Test Cases AI sinh

### 7.1 Tổng hợp nhãn Audit

| API Endpoint | `VALID` | `INCOMPLETE` | `INVALID` | Tổng đã rà soát | Tỷ lệ `VALID` |
| --- | :---: | :---: | :---: | :---: | :---: |
| **`POST /api/apply-coupon`** (`FR09-AC-TC01` – `FR09-AC-TC35`) | **35** | 0 | 0 | **35** | **100%** |
| **`POST /api/coupon-usage`** (`FR09-CU-TC01` – `FR09-CU-TC35`) | **35** | 0 | 0 | **35** | **100%** |
| **Tổng cộng (`FR-09`)** | **70** | **0** | **0** | **70** | **100%** |

### 7.2 Bảng Đối chiếu Audit theo Nhóm & Điều kiện `C1`–`C5`

| Nhóm kiểm thử | Mã Test Cases | Nhãn Audit | Lập luận đối chiếu đặc tả (`FR-09`, `api_specification.md` §5.1, `SEC-01`–`SEC-07`) |
| --- | --- | :---: | --- |
| **AC — Domain Partitioning & BVA** | `FR09-AC-TC01` – `TC15` (15 TCs) | **`VALID`** (15/15) | Đối chiếu đúng cả 2 công thức `percent` (`total * discount_value / 100`) và `fixed` (`discount_value`), `final_amount = total - discount_amount`, đủ biên `C1` (`is_active`, rỗng, độ dài 1), `C2` (`now-60s`, `now+60s`), `C3` (`min-1`, `=min`, `min+1`, `min=0`), `total_amount` âm, và biên kết quả `final_amount = 0` / không âm. |
| **AC — State Transitions (`C5`)** | `FR09-AC-TC16` – `TC22` (7 TCs) | **`VALID`** (7/7) | Bao phủ đúng bất đẳng thức `usage_count < max_uses_per_user` tại các ngưỡng `0/1`, `1/1`, `0/2`, `1/2`, `2/2`, `3/2` và cô lập giữa 2 người dùng độc lập; dữ liệu tiền điều kiện dựng trực tiếp trong SQLite. |
| **AC — Security (`SEC-01`–`SEC-07`)** | `FR09-AC-TC23` – `TC30` (8 TCs) | **`VALID`** (8/8) | Khớp yêu cầu `C4` & `SEC-02` (thiếu JWT, sai chữ ký, hết hạn), chặn bypass `C5` khi thiếu `user_id`, chống IDOR (`SEC-03`), SQLi (`SEC-05`), XSS (`SEC-04`), không lộ thông tin nhạy cảm (`SEC-01`). |
| **AC — Schema & Protocol** | `FR09-AC-TC31` – `TC35` (5 TCs) | **`VALID`** (5/5) | Khớp `api_specification.md` §5.1 (`discount_amount`, `final_amount`, `apiError`) và kiểm tra an toàn kiểu trên `total_amount`. |
| **CU — Domain Partitioning & BVA** | `FR09-CU-TC01` – `TC12` (12 TCs) | **`VALID`** (12/12) | Khớp `server.js:444` & `FR-09`: phân vùng hợp lệ (`percent`/`fixed`, role `user`/`admin`, `max=5`) và các đầu vào không hợp lệ/biên trên `coupon_id` (`999999`, inactive, expired, `0`, `-1`, `1.5`, `INT32_MAX`, `{}`, `null`), đều có hậu kiểm `coupon_usage`. |
| **CU — State Transitions (`C5`)** | `FR09-CU-TC13` – `TC21` (9 TCs) | **`VALID`** (9/9) | Bao phủ đầy đủ chuyển trạng thái ghi lượt dùng `0/1->1/1->Blocked`, `0/2->1/2->2/2->Blocked`, `2/3->3/3->Blocked`, cô lập đa user và đa coupon kèm `dbPostCheck`. |
| **CU — Security (`SEC-01`–`SEC-07`)** | `FR09-CU-TC22` – `TC30` (9 TCs) | **`VALID`** (9/9) | Khớp `SEC-02` (thiếu JWT, `Bearer ` rỗng, sai chữ ký, hết hạn, `alg: none`), chống IDOR/Mass Assignment `user_id` (`SEC-03`), SQLi (`SEC-05`), XSS (`SEC-04`), không lộ thông tin nhạy cảm (`SEC-01`). |
| **CU — Schema & Protocol** | `FR09-CU-TC31` – `TC35` (5 TCs) | **`VALID`** (5/5) | Khớp schema `200 OK` (`{ message }`), `401`, `403`, từ chối `coupon_id` dạng object, và bảo vệ `used_at`/`role` trước extra fields (`SEC-06`). |

> **Kết luận Human Audit (`ID 8`):** Toàn bộ **70/70 test cases** (`35` cho `POST /api/apply-coupon` và `35` cho `POST /api/coupon-usage`) đều đạt nhãn **`VALID`** — đúng đặc tả nghiệp vụ `FR-09`, đúng công thức toán học, có dữ liệu độc lập & cleanup hoàn chỉnh. Tuy nhiên, quá trình rà soát phát hiện **10 khoảng trống kiểm thử quan trọng (5 cho mỗi API)** mà AI đã bỏ sót và được bổ sung ở Mục 8 bên dưới.

---

## 8. 10 Test Cases Sinh viên Bổ sung — Bước 3 (`ID 9`)

### 8.1 API 2A — `POST /api/apply-coupon`: 5 Test Cases Bổ sung (`FR09-AC-TC36` – `FR09-AC-TC40`)

| TC ID | Kỹ thuật / Nhóm | Mục tiêu kiểm thử | DB Seed (Độc lập) | Request (`POST /api/apply-coupon`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR09-AC-TC36` | Equivalence Partitioning (Normalization) | Chuẩn hóa `code` (chữ thường & khoảng trắng đầu/cuối) | User `ac_tc36`; Coupon `FR09_AC_TC36` (`fixed=50000`, `min=300000`) | JWT `ac_tc36`; `{"code":" fr09_ac_tc36 ","total_amount":500000,"user_id":<id>}` | `200 OK`, `discount_amount=50000`, `final_amount=450000` (chuẩn hóa trim + không phân biệt hoa-thường); DB `usage=0` | Xóa user, coupon |
| `FR09-AC-TC37` | BVA & Required Field Validation | Thiếu `total_amount` & biên `total_amount = 0` (`min_order_amount = 0`) | User `ac_tc37`; Coupon `FR09_AC_TC37` (`percent=10`, `min=0`) | **Variant A:** `{"code":"FR09_AC_TC37","user_id":<id>}` (thiếu `total_amount`)<br>**Variant B:** `{"code":"FR09_AC_TC37","total_amount":0,"user_id":<id>}` | **Variant A:** `400 Bad Request` báo thiếu `total_amount` (không báo nhầm chưa đủ ngưỡng).<br>**Variant B:** `200 OK`, `discount_amount=0`, `final_amount=0`. DB `usage=0` | Xóa user, coupon |
| `FR09-AC-TC38` | Decision Table / Multi-condition Priority | Vi phạm đồng thời `C2` (Hết hạn) + `C3` (Chưa đủ ngưỡng) | User `ac_tc38`; Coupon `FR09_AC_TC38` (`fixed=50000`, `min=500000`, `expired_at=2020-01-01`) | JWT `ac_tc38`; `{"code":"FR09_AC_TC38","total_amount":200000,"user_id":<id>}` | `400 Bad Request`; ưu tiên thông báo lỗi `C2` (*"hết hạn"* / *"expired"*) trước `C3` để không lừa người dùng mua thêm hàng; DB `usage=0` | Xóa user, coupon |
| `FR09-AC-TC39` | State / Side-Effect Verification (Idempotency) | Tính Idempotent khi gọi lặp lại 3 lần trước Checkout | User `ac_tc39`; Coupon `FR09_AC_TC39` (`fixed=50000`, `min=300000`, `max=1`) | Gửi liên tiếp **3 requests** giống nhau: JWT `ac_tc39`; `{"code":"FR09_AC_TC39","total_amount":500000,"user_id":<id>}` | Cả 3 lần đều trả `200 OK` giống nhau (`discount=50000`, `final=450000`); DB `coupon_usage` giữ nguyên `count = 0` | Xóa user, coupon |
| `FR09-AC-TC40` | Protocol & Error Handling (`SEC-01`) | Malformed JSON / Sai `Content-Type` (`text/plain`) | User `ac_tc40` | **Variant A:** `Content-Type: application/json`, raw `{"code": "FR09_AC_TC40",`<br>**Variant B:** `Content-Type: text/plain`, raw `{"code":"FR09_AC_TC40","total_amount":500000}` | `400`/`415`, `Content-Type: application/json`, body `{ "error": ... }`; **không** crash `500` và **không** lộ HTML stack trace | Xóa user |

### 8.2 API 2B — `POST /api/coupon-usage`: 5 Test Cases Bổ sung (`FR09-CU-TC36` – `FR09-CU-TC40`)

| TC ID | Kỹ thuật / Nhóm | Mục tiêu kiểm thử | DB Seed (Độc lập) | Request (`POST /api/coupon-usage`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- |
| `FR09-CU-TC36` | Concurrency / TOCTOU (Race Condition) | Gửi đồng thời 5 request song song khi còn đúng 1 lượt (`0/1`) | User `cu_tc36`; Coupon `FR09_CU_TC36` (`max=1`); `usage=0` | Gửi **5 requests song song** (`Promise.all`) với JWT `cu_tc36`; `{"coupon_id":<id>}` | Đúng **1** request trả `200 OK`, **4** request còn lại bị chặn `400`/`409`; DB `coupon_usage` có đúng `count === 1` | Xóa usage, user, coupon |
| `FR09-CU-TC37` | Type Coercion / Input Validation | Ép kiểu ngầm trên `coupon_id` (`true`, `[1]`, `"1"`) | User `cu_tc37`; Coupon `FR09_CU_TC37` (`max=1`) | JWT `cu_tc37`; 3 biến thể: (A) `{"coupon_id":true}`, (B) `{"coupon_id":[1]}`, (C) `{"coupon_id":"1"}` | Cả 3 biến thể đều bị từ chối `400 Bad Request` (không để SQLite ép `true -> 1`); DB `usage_by_user === 0` | Xóa usage, user, coupon |
| `FR09-CU-TC38` | Security / Data Integrity (`SEC-02`) | Orphaned JWT (User đã bị xóa khỏi DB nhưng JWT vẫn còn hạn) | Coupon `FR09_CU_TC38` (`max=1`); **không có user** `id=999999` trong bảng `users` | JWT hợp lệ ký cho `id=999999` (user không tồn tại); `{"coupon_id":<id>}` | `401`/`403`; không chèn bản ghi mồ côi vào `coupon_usage` (`usage_by_coupon === 0`) | Xóa usage, coupon |
| `FR09-CU-TC39` | Protocol & Crash Resistance (`SEC-01`) | Sai `Content-Type` (`text/plain`) / Body rỗng gây `req.body === undefined` | User `cu_tc39`; Coupon `FR09_CU_TC39` (`max=1`) | JWT `cu_tc39`; **Variant A:** `Content-Type: text/plain`, body JSON string; **Variant B:** `Content-Type: text/plain`, body rỗng `""` | `400`/`415` JSON sạch `{ "error": ... }`, **không** crash `500 TypeError` và không lộ HTML stack trace; DB `usage === 0` | Xóa usage, user, coupon |
| `FR09-CU-TC40` | Cross-Endpoint / E2E Consistency | Đồng bộ luồng liên API (`apply-coupon` → `coupon-usage` → `apply-coupon`) | User `cu_tc40`; Coupon `FR09_CU_TC40` (`fixed=50000`, `min=300000`, `max=1`); `usage=0` | **Bước 1:** `POST /api/apply-coupon` (`total=500000`)<br>**Bước 2:** `POST /api/coupon-usage` (`coupon_id=<id>`)<br>**Bước 3:** `POST /api/apply-coupon` (`total=500000`) | Bước 1: `200 OK`; Bước 2: `200 OK`; Bước 3: bị chặn `400 Bad Request` (`C5`); DB `usage === 1` | Xóa usage, user, coupon |

### 8.3 Phân tích nguyên nhân AI bỏ sót 10 Test Cases mở rộng (Why AI Missed Them)

| TC ID | Tình huống kiểm thử bổ sung | Nhóm nguyên nhân | Giải thích chi tiết vì sao AI bỏ sót |
| --- | --- | --- | --- |
| `FR09-AC-TC36` | Chuẩn hóa `code` (chữ thường & khoảng trắng đầu/cuối) | **Model limitations** & **Characteristics of the API** | Bộ 35 TC của AI chỉ kiểm tra `code` khớp chính xác, rỗng `""`, hoặc không tồn tại; bỏ qua hành vi copy-paste thực tế của người dùng và tính phân biệt hoa-thường mặc định của SQLite (`WHERE code = ?`). |
| `FR09-AC-TC37` | Thiếu `total_amount` hoặc `total_amount = 0` (`min_order_amount = 0`) | **Model limitations** | Bộ 35 TC chỉ thử `total_amount = -100000` (`TC11`) và chuỗi `"invalid_number"` (`TC35`), bỏ sót giá trị biên `0` và trường hợp thiếu trường `total_amount` hoàn toàn trong payload. |
| `FR09-AC-TC38` | Vi phạm đồng thời nhiều điều kiện (`C2` Hết hạn + `C3` Chưa đủ ngưỡng) | **Model limitations** & **Prompt quality** | AI thường sinh test theo kiểu cô lập từng điều kiện đơn lẻ (1-way testing). Trong `server.js`, code kiểm tra `total_amount > min_order_amount` trước `expired_at` nên trả sai thông báo ưu tiên. |
| `FR09-AC-TC39` | Tính Idempotent khi gọi lặp lại trước Checkout | **Prompt quality** & **Model limitations** | Bộ 35 TC chỉ gửi 1 request đơn lẻ cho mỗi TC, không kiểm chứng rằng thao tác xem trước (preview) nhiều lần khi chỉnh giỏ hàng không làm tiêu thụ lượt dùng `C5`. |
| `FR09-AC-TC40` | Malformed JSON / Sai `Content-Type` (`text/plain`) | **Prompt quality** & **Characteristics of the API** | Nhóm Schema/Protocol (`TC31`–`TC35`) chỉ kiểm tra JSON hợp lệ về mặt cú pháp, bỏ sót lỗi ở tầng parser/middleware của Express (`body-parser` dễ trả HTML stack trace). |
| `FR09-CU-TC36` | Race Condition (Gửi đồng thời 5 requests khi còn 1 lượt `0/1`) | **Model limitations** & **Characteristics of the API** | Toàn bộ nhóm State Transition (`TC13`–`TC21`) chỉ chạy tuần tự 1 request tại một thời điểm, bỏ sót lỗ hổng tranh chấp đồng thời (TOCTOU) cực kỳ phổ biến ở tính năng giới hạn lượt dùng. |
| `FR09-CU-TC37` | Ép kiểu ngầm trên `coupon_id` (`true`, `[1]`, `"1"`) | **Model limitations** & **Characteristics of the API** | Bộ 35 TC chỉ kiểm tra số thực (`1.5`), `null`, chuỗi SQLi/XSS, và object `{"id":1}` (`TC34`), bỏ sót các kiểu dữ liệu hay bị JavaScript/SQLite ép kiểu ngầm (boolean `true -> 1`, array, numeric string). |
| `FR09-CU-TC38` | Orphaned JWT (User đã bị xóa khỏi DB nhưng JWT vẫn còn hạn) | **Model limitations** & **Characteristics of the API** | Các TC bảo mật (`TC22`–`TC26`) chỉ kiểm tra tính hợp lệ mật mã của JWT (thiếu, sai chữ ký, hết hạn, `alg: none`), bỏ sót trường hợp JWT hợp lệ nhưng thực thể user không còn tồn tại (do SQLite mặc định không bật `PRAGMA foreign_keys`). |
| `FR09-CU-TC39` | Sai `Content-Type` (`text/plain`) / Body rỗng gây `req.body` là `undefined` | **Characteristics of the API** & **Prompt quality** | Tại `server.js:445`, dòng `const { coupon_id } = req.body;` sẽ ném `TypeError` và trả `500` kèm stack trace nếu `req.body` là `undefined`. Bộ 35 TC chỉ test `{}` với `application/json` (`TC11`). |
| `FR09-CU-TC40` | Đồng bộ luồng liên API (`apply-coupon` → `coupon-usage` → `apply-coupon`) | **Prompt quality** | Do nguyên tắc cô lập từng API khi yêu cầu tạo 35 TC riêng biệt cho từng endpoint, AI chưa sinh TC nào xác minh 2 endpoint dùng chung một nguồn trạng thái `coupon_usage` nhất quán xuyên suốt chu trình checkout. |

