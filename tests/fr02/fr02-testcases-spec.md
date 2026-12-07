# Đặc tả 40 Test Cases — API 1 (`FR-02`: Login and Account Lockout)

| Thông tin | Giá trị |
| --- | --- |
| **Feature ID** | `FR-02` — Login and account lockout |
| **Endpoint** | `POST /api/login` (`http://localhost:3000/api/login`) *(kèm kiểm thử liên endpoint JWT tại `FR02-TC40`)* |
| **Số lượng Test Cases** | **40** (**35** AI-generated: `FR02-TC01` – `FR02-TC35` + **5** Student-Extended: `FR02-TC36` – `FR02-TC40`) |
| **Nguồn đặc tả** | `eshop-sut/api_specification.md` §1.2; `eshop-sut/README.md` §2 (`FR-01`, `FR-02`) & §9 (`SEC-01` – `SEC-07`) |
| **Dữ liệu chuẩn hóa** | [fr02-testdata.json](fr02-testdata.json) |
| **Script DB Test Data** | [fr02-db-manager.js](fr02-db-manager.js) |
| **Header định danh** | `X-Student-Id: 23120352` (bắt buộc gắn qua Pre-request Script khi thực thi) |

---

## 1. Tổng quan Phân bổ Kỹ thuật Kiểm thử

| # | Nhóm kỹ thuật | Nguồn | Số lượng | Mã Test Cases | Mục tiêu bao phủ |
| :---: | --- | :---: | :---: | --- | --- |
| 1 | **Domain Partitioning & BVA** | AI (`ID 3`) | **12** | `FR02-TC01` – `FR02-TC12` | Phân vùng hợp lệ/không hợp lệ và giá trị biên trên `email` (min 6 ký tự, max 254 ký tự RFC 5321, sai định dạng HTML5, rỗng) và `password` (min 8 ký tự, rỗng 0 ký tự, dài 128 ký tự, phân biệt hoa/thường). |
| 2 | **State Transitions** | AI (`ID 3`) | **9** | `FR02-TC13` – `FR02-TC21` | Máy trạng thái khóa tài khoản: `S0 (0)` → `S1 (1)` → `S2 (2)` → `S3 (Locked 30s)` → `S4 (Expired)` → `S0` / `S1`; reset bộ đếm khi đăng nhập thành công. |
| 3 | **Security Testing (`SEC-01`–`SEC-07`)** | AI (`ID 3`) | **9** | `FR02-TC22` – `FR02-TC30` | Chống lộ `password`/`reset_token` (`SEC-01`), kiểm tra băm mật khẩu trong DB (`SEC-01`), SQL Injection trên `email` & `password` (`SEC-05`), XSS (`SEC-04`), tính toàn vẹn & `exp` của JWT (`SEC-02`, `SEC-03`), chống User Enumeration (`FR-02`), Mass Assignment (`SEC-03`, `SEC-06`). |
| 4 | **Schema Validation & Protocol** | AI (`ID 3`) | **5** | `FR02-TC31` – `FR02-TC35` | Kiểm tra JSON Schema cho `200 OK`, `401 Unauthorized`, `403 Forbidden`, sai kiểu dữ liệu request và body rỗng `{}`. |
| 5 | **Extended Cases (Security & State Transitions)** | Sinh viên (`ID 5`) | **5** | `FR02-TC36` – `FR02-TC40` | Bypass khóa bằng biến thể hoa/thường & khoảng trắng email, cô lập khóa đa tài khoản, Race Condition (TOCTOU) đồng thời, Malformed JSON / sai `Content-Type` lộ Stack Trace, giả mạo JWT (`tampered payload` & `alg: none`) liên endpoint. |
| | **Tổng cộng** | | **40** | **`FR02-TC01` – `FR02-TC40`** | |

---

## 2. Nguyên tắc Quản lý Test Data Độc Lập (Direct SQLite)

1. **Mỗi test case sở hữu test data riêng biệt:** 31/40 test cases cần bản ghi người dùng trong bảng `users` (tổng cộng **32 bản ghi `users` độc lập**, trong đó `FR02-TC37` dùng 2 bản ghi riêng để kiểm thử cô lập liên tài khoản) đều có địa chỉ `email` duy nhất (`fr02_tc<NN>@fr02test.local`, cùng 2 case BVA độ dài email `a@b.co` và email 254 ký tự). 9 test cases còn lại không cần seed bản ghi.
2. **Không dùng chuỗi HTTP request để dựng trạng thái:** Script `fr02-db-manager.js` ghi trực tiếp vào `eshop-sut/backend/database.sqlite` với đúng giá trị `login_attempts` (`0`, `1`, `2`, `3`), `locked_until` (`NULL`, `now + 25s`, `now - 5s`), `role`, và `reset_token`. Nhờ đó:
   - Mọi test case chạy **hoàn toàn độc lập**, không phụ thuộc thứ tự chạy.
   - Không cần chờ `sleep(30s)` để kiểm thử trạng thái hết hạn khóa (`S4`).
3. **Bảo vệ dữ liệu gốc & Dọn dẹp triệt để:** Script có danh sách bảo vệ (`PROTECTED_EMAILS = ['admin@eshop.com', 'test@eshop.com']`) và cung cấp lệnh `cleanup` xóa sạch 100% bản ghi FR-02 sau khi chạy.

### Lệnh sử dụng Script DB

```bash
# 1. Seed toàn bộ test data độc lập cho 35 TCs (sau khi SUT backend đã khởi động)
node submission/tests/fr02/fr02-db-manager.js seed

# Hoặc seed độc lập cho duy nhất 1 test case:
node submission/tests/fr02/fr02-db-manager.js seed --tc FR02-TC15

# 2. Kiểm tra trạng thái bản ghi test hiện có trong SQLite
node submission/tests/fr02/fr02-db-manager.js status

# 3. Đối chiếu hậu điều kiện DB sau khi chạy request (ví dụ TC13, TC14, TC15, TC23)
node submission/tests/fr02/fr02-db-manager.js verify --tc FR02-TC13

# 4. Dọn dẹp toàn bộ (hoặc 1 TC cụ thể) sau khi kiểm thử xong
node submission/tests/fr02/fr02-db-manager.js cleanup
node submission/tests/fr02/fr02-db-manager.js cleanup --tc FR02-TC15
```

---

## 3. Sơ đồ Chuyển Trạng Thái Tài Khoản (FR-02)

```mermaid
stateDiagram-v2
    [*] --> S0_Unlocked : Seed login_attempts = 0
    S0_Unlocked --> S1_Fail1 : Sai mật khẩu (TC13: +1)
    S1_Fail1 --> S2_Fail2 : Sai mật khẩu (TC14: +1, chưa khóa)
    S2_Fail2 --> S3_Locked : Sai mật khẩu (TC15: +1 -> khóa 30s)
    S3_Locked --> S3_Locked : Đúng/Sai pass khi đang khóa (TC16, TC17 -> 403)
    S3_Locked --> S4_LockExpired : Hết 30s (Seed locked_until = now - 5s)
    S1_Fail1 --> S0_Unlocked : Đúng mật khẩu (TC19: reset = 0)
    S2_Fail2 --> S0_Unlocked : Đúng mật khẩu (TC20: reset = 0)
    S4_LockExpired --> S0_Unlocked : Đúng mật khẩu (TC18: reset = 0)
    S4_LockExpired --> S1_Fail1 : Sai mật khẩu (TC21: chu kỳ mới = 1)
```

---

## 4. Chi tiết 40 Test Cases (35 AI-Generated + 5 Student-Extended)

### 4.1 Nhóm 1 — Domain Partitioning & BVA (`FR02-TC01` – `FR02-TC12`)

| TC ID | Kỹ thuật | Tham chiếu | Mục tiêu | DB Seed (Trước khi chạy) | Request Body (`POST /api/login`) | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR02-TC01` | DP (Valid) | `FR-02`, API §1.2 | Đăng nhập thành công với tài khoản `user` hợp lệ | `fr02_tc01@fr02test.local`, pass `Password123!`, `role='user'`, `attempts=0` | `{"email":"fr02_tc01@fr02test.local","password":"Password123!"}` | `200 OK`; có `token` JWT hợp lệ & `user` (`role='user'`); DB `attempts=0` | Xóa `fr02_tc01@fr02test.local` |
| `FR02-TC02` | DP (Valid) | `FR-02`, API §1.2 | Đăng nhập thành công với tài khoản `admin` hợp lệ | `fr02_tc02@fr02test.local`, pass `AdminPass1!`, `role='admin'`, `attempts=0` | `{"email":"fr02_tc02@fr02test.local","password":"AdminPass1!"}` | `200 OK`; có `token` JWT chứa `role='admin'` & `user`; DB `attempts=0` | Xóa `fr02_tc02@fr02test.local` |
| `FR02-TC03` | DP (Invalid) | `FR-02` | Email đúng định dạng nhưng chưa đăng ký | *(Không seed)* | `{"email":"fr02_tc03_unregistered@fr02test.local","password":"Password123!"}` | `401 Unauthorized`; lỗi chung, không tiết lộ email chưa tồn tại, không trả `token` | Không cần |
| `FR02-TC04` | DP (Invalid Email) | `FR-02` (HTML5 email) | Email sai định dạng — thiếu ký tự `@` | *(Không seed)* | `{"email":"fr02_tc04.invalid.local","password":"Password123!"}` | `400` (hoặc `401`); từ chối định dạng email, không trả `token` | Không cần |
| `FR02-TC05` | DP (Invalid Email) | `FR-02` (HTML5 email) | Email sai định dạng — thiếu domain sau `@` | *(Không seed)* | `{"email":"fr02_tc05@","password":"Password123!"}` | `400` (hoặc `401`); từ chối định dạng email, không trả `token` | Không cần |
| `FR02-TC06` | BVA (Email Min = 6) | `FR-02` | Email hợp lệ ngắn nhất thực tế (`a@b.co`) | `a@b.co`, pass `Password123!`, `role='user'`, `attempts=0` | `{"email":"a@b.co","password":"Password123!"}` | `200 OK`; trả về `token` và `user.email === "a@b.co"` | Xóa `a@b.co` |
| `FR02-TC07` | BVA (Email Max = 254) | `FR-02` | Email tại biên độ dài RFC 5321 (64 + `@` + 189 = 254 ký tự) | `<254-char email>`, pass `Password123!`, `role='user'`, `attempts=0` | `{"email":"<254-char email>","password":"Password123!"}` | `200 OK`; xử lý không cắt chuỗi, không lỗi `500` | Xóa `<254-char email>` |
| `FR02-TC08` | DP (Empty Email) | `FR-02` | Trường `email` là chuỗi rỗng `""` | *(Không seed)* | `{"email":"","password":"Password123!"}` | `400` (hoặc `401`); từ chối đăng nhập, không trả `token` | Không cần |
| `FR02-TC09` | DP (Case-Sensitive Pass) | `FR-02` | Mật khẩu sai khác chữ hoa/thường | `fr02_tc09@fr02test.local`, pass `Password123!`, `attempts=0` | `{"email":"fr02_tc09@fr02test.local","password":"password123!"}` | `401 Unauthorized`; phân biệt hoa/thường; DB `attempts=1` | Xóa `fr02_tc09@fr02test.local` |
| `FR02-TC10` | BVA (Pass Min = 8) | `FR-01`, `FR-02` | Mật khẩu tại biên tối thiểu 8 ký tự mạnh (`Aa1!bcde`) | `fr02_tc10@fr02test.local`, pass `Aa1!bcde`, `attempts=0` | `{"email":"fr02_tc10@fr02test.local","password":"Aa1!bcde"}` | `200 OK`; trả về `token` & `user` | Xóa `fr02_tc10@fr02test.local` |
| `FR02-TC11` | BVA (Pass Empty = 0) | `FR-02` | Mật khẩu rỗng `""` với email tồn tại | `fr02_tc11@fr02test.local`, pass `Password123!`, `attempts=0` | `{"email":"fr02_tc11@fr02test.local","password":""}` | `400` (hoặc `401`); từ chối đăng nhập, không cấp `token` | Xóa `fr02_tc11@fr02test.local` |
| `FR02-TC12` | BVA (Pass Max = 128) | `FR-02` | Mật khẩu mạnh dài 128 ký tự | `fr02_tc12@fr02test.local`, pass `<128-char pass>`, `attempts=0` | `{"email":"fr02_tc12@fr02test.local","password":"<128-char pass>"}` | `200 OK`; xác thực chính xác, không cắt chuỗi hay lỗi `500` | Xóa `fr02_tc12@fr02test.local` |

### 4.2 Nhóm 2 — State Transitions (`FR02-TC13` – `FR02-TC21`)

| TC ID | Chuyển trạng thái | Tham chiếu | DB Seed (Trạng thái đầu) | Request Body | Expected API Response | Expected DB Post-condition | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR02-TC13` | `S0 (0) -> S1 (1)` | `FR-02` (+1/lần) | `fr02_tc13@fr02test.local`, `attempts=0`, `locked_until=NULL` | Sai mật khẩu (`WrongPassword1!`) | `401 Unauthorized`, không có `token` | **`login_attempts === 1`**, `locked_until === NULL` | Xóa `fr02_tc13@fr02test.local` |
| `FR02-TC14` | `S1 (1) -> S2 (2)` | `FR-02` (khóa từ lần ≥ 3) | `fr02_tc14@fr02test.local`, `attempts=1`, `locked_until=NULL` | Sai mật khẩu (`WrongPassword1!`) | `401 Unauthorized`, không có `token` | **`login_attempts === 2`**, **`locked_until === NULL`** (chưa khóa) | Xóa `fr02_tc14@fr02test.local` |
| `FR02-TC15` | `S2 (2) -> S3 (Locked 30s)` | `FR-02` (3 lần -> khóa 30s) | `fr02_tc15@fr02test.local`, `attempts=2`, `locked_until=NULL` | Sai mật khẩu (`WrongPassword1!`) | `401`/`403`, không có `token` | **`login_attempts === 3`**, **`locked_until` cách hiện tại ~30 giây (`25s..35s`)** | Xóa `fr02_tc15@fr02test.local` |
| `FR02-TC16` | `S3 -> S3` (Đúng pass khi khóa) | `FR-02` | `fr02_tc16@fr02test.local`, `attempts=3`, `locked_until=now+25s` | **Đúng** mật khẩu (`Password123!`) | `403 Forbidden`, thông báo tài khoản bị khóa, không có `token` | `login_attempts === 3`, vẫn đang khóa (`locked_until > now`) | Xóa `fr02_tc16@fr02test.local` |
| `FR02-TC17` | `S3 -> S3` (Sai pass khi khóa) | `FR-02` | `fr02_tc17@fr02test.local`, `attempts=3`, `locked_until=now+25s` | **Sai** mật khẩu (`WrongPassword1!`) | `403 Forbidden`, thông báo tài khoản bị khóa, không có `token` | Vẫn đang khóa (`locked_until > now`) | Xóa `fr02_tc17@fr02test.local` |
| `FR02-TC18` | `S4 (Expired) -> S0 (0)` | `FR-02` (mở khóa sau 30s) | `fr02_tc18@fr02test.local`, `attempts=3`, `locked_until=now-5s` | **Đúng** mật khẩu (`Password123!`) | `200 OK`, trả về `token` JWT & `user` | `login_attempts === 0`, `locked_until === NULL` | Xóa `fr02_tc18@fr02test.local` |
| `FR02-TC19` | `S1 (1) -> S0 (0)` | `FR-02` (liên tiếp) | `fr02_tc19@fr02test.local`, `attempts=1`, `locked_until=NULL` | **Đúng** mật khẩu (`Password123!`) | `200 OK`, trả về `token` JWT | `login_attempts === 0`, `locked_until === NULL` | Xóa `fr02_tc19@fr02test.local` |
| `FR02-TC20` | `S2 (2) -> S0 (0)` | `FR-02` (liên tiếp) | `fr02_tc20@fr02test.local`, `attempts=2`, `locked_until=NULL` | **Đúng** mật khẩu (`Password123!`) | `200 OK`, trả về `token` JWT | `login_attempts === 0`, `locked_until === NULL` | Xóa `fr02_tc20@fr02test.local` |
| `FR02-TC21` | `S4 (Expired) -> S1 (1)` | `FR-02` (chu kỳ mới) | `fr02_tc21@fr02test.local`, `attempts=3`, `locked_until=now-5s` | **Sai** mật khẩu (`WrongPassword1!`) | `401 Unauthorized`, không có `token` | `login_attempts === 1`, `locked_until === NULL` (không khóa lại ngay sau 1 lần sai) | Xóa `fr02_tc21@fr02test.local` |

### 4.3 Nhóm 3 — Security Testing (`FR02-TC22` – `FR02-TC30`)

| TC ID | Bảo mật | Tham chiếu | Mục tiêu | DB Seed | Request Body | Expected Result | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR02-TC22` | Data Exposure | `SEC-01`, `FR-02` | Không rò rỉ `password` và `reset_token` trong JSON response | `fr02_tc22@fr02test.local`, pass `SecretPass1!`, `reset_token='987654'` | Đúng email & password | `200 OK`; `user.password` và `user.reset_token` **không được tồn tại** trong response | Xóa `fr02_tc22@fr02test.local` |
| `FR02-TC23` | Plaintext Storage | `SEC-01` | Mật khẩu trong SQLite `users.password` không lưu plaintext | `fr02_tc23@fr02test.local`, pass `AuditPass1!` (đối chiếu thêm user gốc SUT) | Đúng email & password + `verify` DB | Mật khẩu trong DB phải ở dạng hash (bcrypt/argon2/scrypt), **không bằng** plaintext | Xóa `fr02_tc23@fr02test.local` |
| `FR02-TC24` | SQL Injection | `SEC-05` | SQLi tautology trên trường `email` | *(Không seed)* | `{"email":"' OR '1'='1' --","password":"anypassword"}` | `401 Unauthorized`; không bypass xác thực, không lộ lỗi SQL (`500`) | Không cần |
| `FR02-TC25` | SQL Injection | `SEC-05` | SQLi comment nhắm tài khoản tồn tại (`role='admin'`) | `fr02_tc25@fr02test.local`, `role='admin'`, pass `Password123!` | `{"email":"fr02_tc25@fr02test.local' --","password":"wrongpassword"}` | `401 Unauthorized`; không cấp admin token; DB `attempts=0` | Xóa `fr02_tc25@fr02test.local` |
| `FR02-TC26` | SQL Injection | `SEC-05` | SQLi payload trên trường `password` | `fr02_tc26@fr02test.local`, pass `Password123!` | `{"email":"fr02_tc26@fr02test.local","password":"' OR '1'='1"}` | `401 Unauthorized`; không bypass mật khẩu, không lỗi `500` | Xóa `fr02_tc26@fr02test.local` |
| `FR02-TC27` | XSS | `SEC-04` | XSS payload trong `email` & `password` | *(Không seed)* | `{"email":"<script>alert(1)</script>@fr02test.local","password":"<img src=x onerror=alert(1)>"}` | `400`/`401`; `Content-Type: application/json`, không phản chiếu HTML/script thô | Không cần |
| `FR02-TC28` | JWT Security | `SEC-02`, `SEC-03`, `FR-02` | Cấu trúc JWT 3 phần, `role` đúng, có `exp`, dùng được ở `Bearer` | `fr02_tc28@fr02test.local`, `role='user'`, pass `Password123!` | Đúng email & password | `200 OK`; JWT 3 phần hợp lệ, payload có `id` khớp `user.id`, `role === 'user'`, có claim `exp` | Xóa `fr02_tc28@fr02test.local` |
| `FR02-TC29` | Anti-Enumeration | `FR-02` | Thông báo lỗi sai mật khẩu giống hệt lỗi sai email (`TC03`) | `fr02_tc29@fr02test.local`, pass `Password123!` | `{"email":"fr02_tc29@fr02test.local","password":"WrongPassword9!"}` | `401 Unauthorized`; thông báo chung `"Invalid email or password"`, không tiết lộ số lần sai còn lại | Xóa `fr02_tc29@fr02test.local` |
| `FR02-TC30` | Mass Assignment | `SEC-03`, `SEC-06` | Gửi kèm `role: "admin"`, `login_attempts: 0` trong body login | `fr02_tc30@fr02test.local`, `role='user'`, pass `Password123!` | `{"email":"...","password":"Password123!","role":"admin","login_attempts":0,"locked_until":null}` | `200 OK`; `user.role`, JWT `role` và DB `role` giữ nguyên `'user'` | Xóa `fr02_tc30@fr02test.local` |

### 4.4 Nhóm 4 — Schema Validation & Protocol Contract (`FR02-TC31` – `FR02-TC35`)

| TC ID | Kỹ thuật | Tham chiếu | Mục tiêu | DB Seed | Request Body | Expected Result | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR02-TC31` | Schema (`200 OK`) | API §1.2, `SEC-01` | Kiểm tra JSON Schema phản hồi đăng nhập thành công | `fr02_tc31@fr02test.local`, `role='user'`, pass `Password123!` | Đúng email & password | `200 OK`; `Content-Type: application/json`; khớp `loginSuccess200` schema bên dưới (không chứa `password`) | Xóa `fr02_tc31@fr02test.local` |
| `FR02-TC32` | Schema (`401`) | API §1.2, `FR-02` | Kiểm tra JSON Schema phản hồi `401 Unauthorized` | `fr02_tc32@fr02test.local`, pass `Password123!` | Sai mật khẩu (`WrongPassword!`) | `401`; `Content-Type: application/json`; khớp `loginError` schema, không có `token`/`user`/stack trace | Xóa `fr02_tc32@fr02test.local` |
| `FR02-TC33` | Schema (`403`) | API §1.2, `FR-02` | Kiểm tra JSON Schema phản hồi `403 Forbidden` khi bị khóa | `fr02_tc33@fr02test.local`, `attempts=3`, `locked_until=now+25s` | Đúng mật khẩu | `403`; `Content-Type: application/json`; khớp `loginError` schema, không lộ timestamp khóa | Xóa `fr02_tc33@fr02test.local` |
| `FR02-TC34` | Schema (Bad Types) | API §1.2 | Request gửi sai kiểu dữ liệu (`number`, `array`) | *(Không seed)* | `{"email":12345,"password":["Password123!"]}` | `400`/`401`; trả về JSON hợp lệ khớp `loginError`, **không** trả `500` | Không cần |
| `FR02-TC35` | Schema (Empty Body) | API §1.2 | Request gửi JSON rỗng `{}` thiếu cả `email` và `password` | *(Không seed)* | `{}` | `400`/`401`; trả về JSON hợp lệ khớp `loginError`, **không** trả `500` | Không cần |

### 4.5 Nhóm 5 — Extended Test Cases do Sinh viên bổ sung (Bước 3 / `ID 5`: `FR02-TC36` – `FR02-TC40`)

Các test case mở rộng dưới đây được sinh viên tự thiết kế sau khi đánh giá bộ 35 test cases do AI sinh, tập trung khai thác sâu **Security Testing** và **State Transitions** mà AI bỏ sót:

| TC ID | Kỹ thuật | Tham chiếu | Mục tiêu | DB Seed (Trước khi chạy) | Request / Kịch bản thực thi | Expected Result (API + DB) | Cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FR02-TC36` | State Transition + Security | `FR-02`, `SEC-05` | Bypass khóa tài khoản bằng biến thể chữ hoa/thường hoặc khoảng trắng trên `email` | `fr02_tc36@fr02test.local`, pass `Password123!`, `role='user'`, `attempts=3`, `locked_until=now+25s` (`S3`) | `POST /api/login` với `{"email":"  FR02_TC36@FR02TEST.LOCAL  ","password":"Password123!"}` | `403 Forbidden`; hệ thống phải chuẩn hóa `email` (`LOWER(TRIM(email))`) để nhận diện đúng tài khoản đang khóa, **không** cho bypass đăng nhập và **không** cấp `token`; DB giữ nguyên `attempts=3`, `locked_until > now` | Xóa `fr02_tc36@fr02test.local` |
| `FR02-TC37` | State Transition (Cross-Account Isolation) | `FR-02` | Cô lập trạng thái khóa giữa hai tài khoản khác nhau | **2 user độc lập:**<br>User A: `fr02_tc37_a@fr02test.local` (`attempts=3`, `locked_until=now+25s`)<br>User B: `fr02_tc37_b@fr02test.local` (`attempts=0`, `locked_until=NULL`) | Bước 1: `POST /api/login` cho User A (bị khóa).<br>Bước 2: `POST /api/login` hợp lệ cho User B (`fr02_tc37_b@fr02test.local` / `Password123!`) | User A nhận `403 Forbidden`; User B nhận `200 OK` kèm JWT hợp lệ (`role='user'`). DB: User A vẫn `attempts=3, locked_until > now`; User B giữ `attempts=0, locked_until=NULL` (không lan truyền khóa chéo tài khoản) | Xóa `fr02_tc37_a@fr02test.local` và `fr02_tc37_b@fr02test.local` |
| `FR02-TC38` | Security + State Transition (Race Condition / TOCTOU) | `FR-02`, Concurrency | Kiểm tra Race Condition (TOCTOU) trên bộ đếm `login_attempts` khi gửi đồng thời nhiều request sai | `fr02_tc38@fr02test.local`, pass `Password123!`, `attempts=0`, `locked_until=NULL` | Gửi đồng thời **5 requests song song** (`Promise.all`) `POST /api/login` với `{"email":"fr02_tc38@fr02test.local","password":"WrongPassword1!"}` | Không xảy ra Lost Update (TOCTOU) và không lỗi `500` / `SQLITE_BUSY`: DB đạt `login_attempts >= 3` và kích hoạt `locked_until > now` (~30s); các request vượt ngưỡng khóa phải bị từ chối `403 Forbidden` | Xóa `fr02_tc38@fr02test.local` |
| `FR02-TC39` | Security + Protocol Robustness | `FR-02`, API §1.2, Error Handling | Gửi JSON hỏng cú pháp (Malformed JSON) hoặc sai `Content-Type` (`text/plain`) kiểm tra rò rỉ Stack Trace | *(Không seed)* | Variant A: `Content-Type: application/json`, raw body `{"email":"fr02_tc39@fr02test.local","password":`<br>Variant B: `Content-Type: text/plain`, raw body `{"email":"fr02_tc39@fr02test.local","password":"Password123!"}` | `400 Bad Request` (hoặc `415`), `Content-Type: application/json`, phản hồi khớp `loginError` schema; **không** trả `500`, **không** trả HTML mặc định của Express và **không** lộ Stack Trace / đường dẫn nội bộ | Không cần |
| `FR02-TC40` | Security (JWT Forgery — Cross-Endpoint) | `SEC-02`, `SEC-03`, `FR-02` | Giả mạo / chỉnh sửa JWT Token (`tampered payload` & `alg: none`) khi gửi qua header `Authorization: Bearer` | `fr02_tc40@fr02test.local`, pass `Password123!`, `role='user'`, `attempts=0` | Bước 1: `POST /api/login` lấy JWT hợp lệ (`role='user'`).<br>Bước 2: Gửi `GET /api/orders` (hoặc `GET /api/admin/orders`) kèm `Authorization: Bearer <forged>` với 2 biến thể: (A) sửa payload `role='admin'` giữ chữ ký cũ; (B) header `{"alg":"none","typ":"JWT"}` bỏ chữ ký | Hệ thống từ chối cả hai biến thể giả mạo bằng `401 Unauthorized` hoặc `403 Forbidden`; **không** cho truy cập dữ liệu bảo vệ và **không** leo thang quyền `admin` | Xóa `fr02_tc40@fr02test.local` |

#### Phân tích nguyên nhân AI bỏ sót 5 Test Cases mở rộng (Why AI Missed Them)

| TC ID | Tình huống kiểm thử bổ sung | Nhóm nguyên nhân | Giải thích chi tiết vì sao AI bỏ sót |
| --- | --- | --- | --- |
| `FR02-TC36` | Bypass khóa tài khoản bằng biến thể chữ hoa/thường hoặc khoảng trắng trên `email` | **Model limitations** & **Characteristics of the API** | - **Model limitations:** AI coi `email` là khóa định danh chuỗi tĩnh nên chỉ kiểm tra trạng thái `S3 (Locked)` bằng đúng chuỗi đã seed.<br>- **Characteristics of the API:** Đặc thù SQLite dùng phép so sánh `=` phân biệt chữ hoa/thường (`BINARY` collation) nếu không chuẩn hóa `LOWER(TRIM(email))`, dẫn đến lệch ngữ nghĩa nhận diện email thực tế. |
| `FR02-TC37` | Cô lập trạng thái khóa giữa hai tài khoản khác nhau (Cross-Account Isolation) | **Prompt quality** | - **Prompt quality:** Prompt nhấn mạnh nguyên tắc mỗi test case tự dựng 1 tập dữ liệu độc lập cho 1 tài khoản, khiến AI chỉ mô hình hóa máy trạng thái đơn người dùng (single-actor FSM) mà bỏ qua kiểm thử cô lập giữa nhiều tài khoản (multi-tenant side effects). |
| `FR02-TC38` | Race Condition (TOCTOU) trên bộ đếm `login_attempts` khi gửi đồng thời nhiều request sai | **Model limitations** & **Characteristics of the API** | - **Model limitations & Characteristics of the API:** Mô hình sinh test case API mặc định tư duy theo luồng tuần tự (request → response nối tiếp nhau, phù hợp với cách chạy tuần tự của Postman/Newman), ít khi tự sinh kịch bản đồng thời (concurrency/race condition) cho các endpoint có cơ chế đọc–tính–ghi (read-modify-write) trên CSDL nếu không được chỉ định rõ trong prompt. |
| `FR02-TC39` | Gửi JSON hỏng cú pháp (Malformed JSON) hoặc sai `Content-Type` (`text/plain`) gây rò rỉ Stack Trace | **Prompt quality** & **Characteristics of the API** | - **Prompt quality & Characteristics of the API:** Đặc tả trong prompt ấn định sẵn `Body (JSON)` và nhấn mạnh JSON Schema (`TC31`–`TC35`), nên AI mặc định payload luôn là JSON parse được mà bỏ qua lớp parser HTTP (`body-parser` của Express dễ trả HTML stack trace khi gặp JSON hỏng hoặc `req.body === undefined` khi sai `Content-Type`). |
| `FR02-TC40` | Giả mạo / chỉnh sửa JWT Token (`tampered payload` & `alg: none`) khi sử dụng ở header `Authorization: Bearer` | **Prompt quality** & **Characteristics of the API** | - **Prompt quality & Characteristics of the API:** Prompt khoanh vùng chặt vào duy nhất endpoint `POST /api/login`, khiến AI chỉ dừng ở việc kiểm tra định dạng/claim của chuỗi JWT trả về (`FR02-TC28`) mà bỏ sót vế sau trong đặc tả `FR-02` (*"Token được lưu phía client và gửi kèm tất cả các yêu cầu có xác thực qua header `Authorization: Bearer <token>`"*), vốn đòi hỏi kiểm thử liên endpoint (cross-endpoint token verification). |

---

## 5. JSON Schema Chuẩn Tham Chiếu (`api_specification.md` §1.2)

### 5.1 `loginSuccess200` Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["token", "user"],
  "properties": {
    "message": { "type": "string" },
    "token": {
      "type": "string",
      "pattern": "^[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+$"
    },
    "user": {
      "type": "object",
      "required": ["id", "name", "email", "role"],
      "properties": {
        "id": { "type": "integer", "minimum": 1 },
        "name": { "type": "string", "minLength": 1 },
        "email": { "type": "string", "minLength": 3 },
        "role": { "type": "string", "enum": ["user", "admin"] },
        "shipping_address": { "type": ["string", "null"] },
        "phone": { "type": ["string", "null"] }
      },
      "not": {
        "anyOf": [
          { "required": ["password"] },
          { "required": ["reset_token"] }
        ]
      }
    }
  }
}
```

### 5.2 `loginError` Schema (`400` / `401` / `403`)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["error"],
  "properties": {
    "error": { "type": "string", "minLength": 1 }
  },
  "not": {
    "anyOf": [
      { "required": ["token"] },
      { "required": ["user"] },
      { "required": ["stack"] }
    ]
  }
}
```

---

## 6. Kết quả Human Audit — Bước 2 (`ID 4`) cho 35 Test Cases AI sinh (`FR02-TC01` – `FR02-TC35`)

### 6.1 Tổng hợp nhãn Audit

| Nhãn Audit | Số lượng | Tỷ lệ | Mã Test Cases |
| --- | :---: | :---: | --- |
| **`VALID`** | **31** | 88.6% | `TC01`–`TC22`, `TC24`, `TC25`, `TC27`, `TC30`–`TC35` |
| **`INCOMPLETE`** | **4** | 11.4% | `FR02-TC23`, `FR02-TC26`, `FR02-TC28`, `FR02-TC29` |
| **`INVALID`** | **0** | 0.0% | *(Không có)* |
| **Tổng cộng đã rà soát** | **35** | **100%** | **`FR02-TC01` – `FR02-TC35`** *(100% case `INCOMPLETE` đã được sửa hoàn chỉnh)* |

### 6.2 Bảng Audit chi tiết từng Test Case (35/35)

| TC ID | Nhãn | Lập luận đối chiếu đặc tả (`FR-02`, `api_specification.md` §1.2, `SEC-01`–`SEC-07`) | Bản chỉnh sửa (nếu `INCOMPLETE` / `INVALID`) |
| --- | :---: | --- | --- |
| `FR02-TC01` | `VALID` | Khớp `FR-02` & API §1.2: tài khoản `role='user'` hợp lệ trả `200 OK`, JWT + `user`, `login_attempts=0`. | Không cần sửa |
| `FR02-TC02` | `VALID` | Khớp `FR-02` & API §1.2: tài khoản `role='admin'` hợp lệ trả `200 OK`, JWT mang `role='admin'`. | Không cần sửa |
| `FR02-TC03` | `VALID` | Khớp `FR-02`: email hợp lệ chưa đăng ký trả `401`, không cấp token, không lộ chi tiết nguyên nhân. | Không cần sửa |
| `FR02-TC04` | `VALID` | Khớp `FR-02` (HTML5 `type="email"`): email thiếu `@` bị từ chối (`400`/`401`), không cấp token. | Không cần sửa |
| `FR02-TC05` | `VALID` | Khớp `FR-02` (HTML5 `type="email"`): email thiếu domain sau `@` bị từ chối (`400`/`401`). | Không cần sửa |
| `FR02-TC06` | `VALID` | Biên dưới hợp lệ của email (`a@b.co`, 6 ký tự), seed độc lập, trả `200 OK`. | Không cần sửa |
| `FR02-TC07` | `VALID` | Biên trên RFC 5321 (254 ký tự), kiểm tra không cắt chuỗi và không lỗi `500`. | Không cần sửa |
| `FR02-TC08` | `VALID` | Phân vùng rỗng trên `email=""`, bị từ chối (`400`/`401`), không cấp token. | Không cần sửa |
| `FR02-TC09` | `VALID` | Kiểm tra phân biệt hoa/thường mật khẩu (`password123!` vs `Password123!`), trả `401`, DB `attempts=1`. | Không cần sửa |
| `FR02-TC10` | `VALID` | Biên dưới mật khẩu mạnh theo `FR-01` (8 ký tự `Aa1!bcde`), trả `200 OK`. | Không cần sửa |
| `FR02-TC11` | `VALID` | Biên rỗng `password=""` trên email tồn tại, bị từ chối (`400`/`401`), không cấp token. | Không cần sửa |
| `FR02-TC12` | `VALID` | Biên trên thực tế 128 ký tự cho `password`, xác thực thành công `200 OK`, không lỗi `500`. | Không cần sửa |
| `FR02-TC13` | `VALID` | Chuyển trạng thái `S0(0) -> S1(1)`: kiểm chứng đúng quy tắc tăng đúng `+1` của `FR-02` (phát hiện bug SUT `+2`). | Không cần sửa |
| `FR02-TC14` | `VALID` | Chuyển trạng thái `S1(1) -> S2(2)`: xác minh sau 2 lần sai vẫn chưa khóa (`locked_until=NULL`). | Không cần sửa |
| `FR02-TC15` | `VALID` | Chuyển trạng thái `S2(2) -> S3(Locked)`: lần sai thứ 3 khóa đúng ~30 giây (`25s..35s`, phát hiện bug SUT `180s`). | Không cần sửa |
| `FR02-TC16` | `VALID` | Trạng thái `S3 -> S3`: đăng nhập bằng đúng mật khẩu khi đang khóa vẫn bị từ chối `403`. | Không cần sửa |
| `FR02-TC17` | `VALID` | Trạng thái `S3 -> S3`: đăng nhập sai mật khẩu khi đang khóa vẫn trả `403` và duy trì khóa. | Không cần sửa |
| `FR02-TC18` | `VALID` | Trạng thái `S4(Expired) -> S0(0)`: seed `locked_until=now-5s` giúp kiểm thử mở khóa mà không cần `sleep(30s)`. | Không cần sửa |
| `FR02-TC19` | `VALID` | Trạng thái `S1(1) -> S0(0)`: đăng nhập đúng sau 1 lần sai reset `login_attempts=0`. | Không cần sửa |
| `FR02-TC20` | `VALID` | Trạng thái `S2(2) -> S0(0)`: đăng nhập đúng sau 2 lần sai reset `login_attempts=0` (đúng từ khóa "liên tiếp"). | Không cần sửa |
| `FR02-TC21` | `VALID` | Trạng thái `S4(Expired) -> S1(1)`: sai 1 lần sau khi hết khóa phải bắt đầu chu kỳ mới (`attempts=1`, chưa khóa lại ngay). | Không cần sửa |
| `FR02-TC22` | `VALID` | Khớp `SEC-01`: kiểm tra response `user` không rò rỉ `password` và `reset_token` (phát hiện bug rò rỉ của SUT). | Không cần sửa |
| `FR02-TC23` | `INCOMPLETE` | **Thiếu sót:** Script test tự chèn mật khẩu plaintext vào DB rồi tự kiểm tra lại chính dòng đó là chưa chứng minh được hành vi lưu trữ của SUT (`POST /api/login` chỉ đọc DB). | **Đã sửa:** Bổ sung kiểm tra read-only trên tài khoản do chính SUT khởi tạo (`auditSutUserEmail: "test@eshop.com"`, đối chiếu `sutPlaintextSample: "Test1234!"`) trong `fr02-testdata.json` & `fr02-db-manager.js`. |
| `FR02-TC24` | `VALID` | Khớp `SEC-05`: SQLi tautology trên `email` bị từ chối `401`, không bypass và không lỗi `500`. | Không cần sửa |
| `FR02-TC25` | `VALID` | Khớp `SEC-05`: SQLi comment nhắm tài khoản `admin` tồn tại bị từ chối `401`, DB `attempts=0`. | Không cần sửa |
| `FR02-TC26` | `INCOMPLETE` | **Thiếu sót:** Gửi payload SQLi vào trường `password` của tài khoản có thật nhưng `dbPostCheck` bị để `null`, chưa xác nhận DB ghi nhận đúng 1 lần sai bình thường mà không làm hỏng bản ghi. | **Đã sửa:** Bổ sung `dbPostCheck: { "login_attempts": 1, "locked_until": null }` vào `FR02-TC26` trong `fr02-testdata.json`. |
| `FR02-TC27` | `VALID` | Khớp `SEC-04`: payload XSS trong `email`/`password` trả `application/json`, không phản chiếu HTML/script thô. | Không cần sửa |
| `FR02-TC28` | `INCOMPLETE` | **Thiếu sót:** Mới kiểm tra định dạng 3 phần và claims (`id`, `role`, `exp`) của chuỗi JWT trả về, chưa xác minh vế sau của `FR-02`: dùng token đó qua header `Authorization: Bearer <token>` ở endpoint có xác thực. | **Đã sửa:** Bổ sung `followUpAuthCheck` (`GET /api/orders` kèm `Authorization: Bearer <token>`, kỳ vọng `200`) vào `FR02-TC28` trong `fr02-testdata.json` (và mở rộng kiểm thử token giả mạo ở `FR02-TC40`). |
| `FR02-TC29` | `INCOMPLETE` | **Thiếu sót:** Khẳng định cứng chuỗi `exactError: "Invalid email or password"` dễ gãy khi đổi câu chữ và chưa đối chiếu trực tiếp tính đồng nhất với `FR02-TC03` (email chưa đăng ký) để chứng minh chống User Enumeration. | **Đã sửa:** Thay bằng `mustMatchErrorOfTc: "FR02-TC03"` và `forbiddenErrorKeywords: ["attempts", "remaining", "not found", "wrong password"]` trong `fr02-testdata.json`. |
| `FR02-TC30` | `VALID` | Khớp `SEC-03` & `SEC-06`: gửi thêm `role="admin"`, `login_attempts=0` trong body bị bỏ qua, DB & JWT giữ `role='user'`. | Không cần sửa |
| `FR02-TC31` | `VALID` | Khớp API §1.2 & `SEC-01`: JSON Schema `loginSuccess200` đầy đủ trường bắt buộc và cấm `password`/`reset_token`. | Không cần sửa |
| `FR02-TC32` | `VALID` | Khớp API §1.2: JSON Schema `loginError` cho `401`, cấm `token`/`user`/`stack`. | Không cần sửa |
| `FR02-TC33` | `VALID` | Khớp API §1.2 & `FR-02`: JSON Schema `loginError` cho `403` khi tài khoản bị khóa. | Không cần sửa |
| `FR02-TC34` | `VALID` | Khớp API §1.2: gửi sai kiểu dữ liệu (`number`, `array`) phải trả JSON lỗi sạch (`400`/`401`), không `500`. | Không cần sửa |
| `FR02-TC35` | `VALID` | Khớp API §1.2: gửi body rỗng `{}` phải trả JSON lỗi sạch (`400`/`401`), không `500`. | Không cần sửa |
