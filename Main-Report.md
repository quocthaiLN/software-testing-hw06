# HW06-AI — API Testing Report (EShop SUT)

| Thông tin | Giá trị |
| --- | --- |
| **Sinh viên** | Le Nguyen Quoc Thai |
| **MSSV** | 23120352 |
| **Bài tập** | HW06-AI — API Testing |
| **System Under Test (SUT)** | EShop Backend API (`http://localhost:3000`) |
| **Công cụ thực thi** | Postman + Newman |
| **Public GitHub Repository** | https://github.com/quocthaiLN/software-testing-hw06 |
| **Báo cáo liên quan** | [README.md](README.md) · [AI-Audit-Report.md](AI-Audit-Report.md) · [AI-Critique-Report.md](AI-Critique-Report.md) |

---

## 1. Phạm vi & Lựa chọn 3 API (ID 1)

### 1.1 Bảng ánh xạ 3 API theo Pool A, B, C

| API Slot | Pool | Feature ID | Tên tính năng | Endpoints & Method | Tham chiếu đặc tả |
| --- | --- | --- | --- | --- | --- |
| **API 1** | Pool A — Authentication, Categories, and Products | `FR-02` | Login and account lockout | `POST /api/login` | `api_specification.md` §1.2; `README.md` §2 (FR-02), §9 (SEC-01, SEC-05) |
| **API 2** | Pool B — Shopping Cart and Checkout | `FR-09` | Discount coupons | `POST /api/apply-coupon` *(kèm `POST /api/coupon-usage` cho chuyển trạng thái lượt dùng C5)* | `api_specification.md` §5.1; `README.md` §4 (FR-09: C1–C5), §9 (SEC-02, SEC-05) |
| **API 3** | Pool C — Web Admin | `FR-17` | Coupon management (CRUD) | `GET /api/coupons`<br>`POST /api/admin/coupons`<br>`DELETE /api/admin/coupons/:id` | `api_specification.md` §5.2, §6.4; `README.md` §6 (FR-12, FR-17), §9 (SEC-02, SEC-03, SEC-05) |

### 1.2 Xác nhận không trùng lặp trong nhóm

- **Trạng thái:** Đã đối chiếu và xác nhận bộ 3 API đã chọn (**Pool A:** `FR-02`, **Pool B:** `FR-09`, **Pool C:** `FR-17`) không trùng lặp với lựa chọn của các thành viên khác trong nhóm.

---

## 2. Chiến lược AI-First & Lý thuyết API Testing (ID 2)

- **Lý thuyết API Testing áp dụng:**
  1. **Domain Partitioning (Phân vùng miền giá trị & Biên):** Phân hoạch tương đương và giá trị biên trên từng tham số đầu vào (email, password, code, `total_amount`, `min_order_amount`, `discount_value`, `expired_at`, `max_uses_per_user`, `:id`).
  2. **State Transitions (Chuyển đổi trạng thái):** Kiểm thử máy trạng thái khóa tài khoản (`unlocked` $\rightarrow$ sai 1, 2, $\ge 3$ lần $\rightarrow$ khóa 30s $\rightarrow$ reset), trạng thái hiệu lực & lượt dùng coupon (`0` $\rightarrow$ `max_uses_per_user`), và vòng đời CRUD coupon.
  3. **Security Testing (`SEC-01`–`SEC-07`):** Kiểm thử xác thực JWT (`SEC-02`), phân quyền Admin `role = 'admin'` (`SEC-03`), SQL Injection (`SEC-05`), rò rỉ mật khẩu plaintext (`SEC-01`), IDOR và bypass nghiệp vụ.
  4. **Schema Validation:** Kiểm tra cấu trúc JSON, kiểu dữ liệu và các trường bắt buộc của response khớp đặc tả.
- **Quy trình dẫn dắt AI 4 bước cho mỗi API:** `Generate (≥ 35 TCs)` $\rightarrow$ `Audit (VALID / INVALID / INCOMPLETE)` $\rightarrow$ `Extend (≥ 5 TCs sinh viên tự phát hiện)` $\rightarrow$ `Execute (Postman + Newman)`.

---

## 3. API 1 — `FR-02`: Login and account lockout (ID 3–6)

### 3.1 Bước 1: Generate với AI (ID 3)

Đã thiết kế đủ **35 test cases** (`FR02-TC01` – `FR02-TC35`) cho endpoint `POST /api/login` dựa trên `eshop-sut/api_specification.md` (§1.2) và `eshop-sut/README.md` (`FR-02`, `SEC-01`–`SEC-07`), lưu chi tiết tại [tests/fr02/fr02-testcases-spec.md](tests/fr02/fr02-testcases-spec.md) và [tests/fr02/fr02-testdata.json](tests/fr02/fr02-testdata.json):

| Nhóm kỹ thuật | Số lượng | Mã Test Cases | Nội dung bao phủ |
| --- | :---: | --- | --- |
| Domain Partitioning & BVA | 12 | `FR02-TC01` – `FR02-TC12` | Phân vùng hợp lệ/không hợp lệ và biên độ dài trên `email` (6–254 ký tự, định dạng HTML5, rỗng) và `password` (0, 8, 128 ký tự, phân biệt hoa/thường). |
| State Transitions | 9 | `FR02-TC13` – `FR02-TC21` | Chuyển trạng thái khóa tài khoản: `S0(0) -> S1(1) -> S2(2) -> S3(Locked 30s) -> S4(Expired) -> S0/S1`, reset bộ đếm khi đăng nhập thành công. |
| Security Testing (`SEC-01`–`SEC-07`) | 9 | `FR02-TC22` – `FR02-TC30` | Chống lộ `password`/`reset_token` (`SEC-01`), kiểm tra băm mật khẩu DB (`SEC-01`), SQLi (`SEC-05`), XSS (`SEC-04`), JWT claims & `exp` (`SEC-02`/`SEC-03`), chống User Enumeration (`FR-02`), Mass Assignment (`SEC-03`/`SEC-06`). |
| Schema Validation & Protocol | 5 | `FR02-TC31` – `FR02-TC35` | JSON Schema cho `200 OK`, `401 Unauthorized`, `403 Forbidden`, sai kiểu dữ liệu và body rỗng `{}`. |
| **Tổng cộng** | **35** | **`FR02-TC01` – `FR02-TC35`** | |

- **Kiến trúc Test Data độc lập (Direct SQLite Script):** Toàn bộ 27/35 test cases cần bản ghi `users` được khởi tạo độc lập với email riêng trực tiếp vào `eshop-sut/backend/database.sqlite` qua script [tests/fr02/fr02-db-manager.js](tests/fr02/fr02-db-manager.js) (`seed`, `verify`, `cleanup`, `status`, hỗ trợ từng `--tc`), không dùng chuỗi HTTP request dựng điều kiện và không tác động tới 2 tài khoản mặc định (`admin@eshop.com`, `test@eshop.com`).

### 3.2 Bước 2: Audit — Human Review (ID 4)

Đã rà soát thủ công **100% (35/35)** test cases do AI sinh (`FR02-TC01` – `FR02-TC35`) đối chiếu `eshop-sut/api_specification.md` (§1.2) và `eshop-sut/README.md` (`FR-01`, `FR-02`, `SEC-01`–`SEC-07`), bảng chi tiết 35 dòng lưu tại [tests/fr02/fr02-testcases-spec.md](tests/fr02/fr02-testcases-spec.md) (§6):

- **Kết quả phân loại:** **31 `VALID` (88.6%)**, **4 `INCOMPLETE` (11.4%)**, **0 `INVALID` (0%)**.
- **Chi tiết 4 trường hợp `INCOMPLETE` và bản chỉnh sửa đã áp dụng vào [tests/fr02/fr02-testdata.json](tests/fr02/fr02-testdata.json) & [tests/fr02/fr02-db-manager.js](tests/fr02/fr02-db-manager.js):**

| TC ID | Nhãn | Lý do đánh giá `INCOMPLETE` | Bản sửa hoàn chỉnh |
| --- | :---: | --- | --- |
| `FR02-TC23` | `INCOMPLETE` | Script tự seed mật khẩu plaintext rồi tự kiểm tra lại chính bản ghi đó là chưa chứng minh được hành vi lưu trữ của SUT (`POST /api/login` chỉ đọc DB). | Bổ sung kiểm tra read-only trên tài khoản do chính SUT khởi tạo (`auditSutUserEmail: "test@eshop.com"`, đối chiếu `"Test1234!"`) trong `fr02-testdata.json` và `fr02-db-manager.js`. |
| `FR02-TC26` | `INCOMPLETE` | Gửi payload SQLi ở trường `password` trên user tồn tại nhưng bỏ trống `dbPostCheck`, chưa kiểm chứng DB tăng `login_attempts=1` bình thường và không bị corrupt. | Bổ sung `dbPostCheck: { "login_attempts": 1, "locked_until": null }`. |
| `FR02-TC28` | `INCOMPLETE` | Chỉ kiểm tra định dạng/claims chuỗi JWT trả về mà chưa xác minh vế sau của `FR-02`: gửi token qua header `Authorization: Bearer <token>` ở endpoint có xác thực. | Bổ sung `followUpAuthCheck` (`GET /api/orders` kèm `Authorization: Bearer <token>`, kỳ vọng `200`). |
| `FR02-TC29` | `INCOMPLETE` | Khẳng định cứng chuỗi `exactError: "Invalid email or password"` dễ gãy và chưa so sánh trực tiếp tính đồng nhất với `FR02-TC03` (chống User Enumeration). | Thay bằng `mustMatchErrorOfTc: "FR02-TC03"` và danh sách cấm `forbiddenErrorKeywords` (`attempts`, `remaining`, `not found`, `wrong password`). |

### 3.3 Bước 3: Extend — Test cases sinh viên bổ sung (ID 5)

Sau khi rà soát bộ 35 test cases do AI sinh, sinh viên bổ sung **5 test cases mở rộng** (`FR02-TC36` – `FR02-TC40`, nâng tổng số lên **40 test cases**) tập trung vào **Security Testing** và **State Transitions** tại [tests/fr02/fr02-testcases-spec.md](tests/fr02/fr02-testcases-spec.md) (§4.5) và [tests/fr02/fr02-testdata.json](tests/fr02/fr02-testdata.json):

| TC ID | Kỹ thuật | Kịch bản kiểm thử bổ sung | Nhóm nguyên nhân AI bỏ sót | Tóm tắt vì sao AI bỏ sót |
| --- | --- | --- | --- | --- |
| `FR02-TC36` | State Transition + Security | Bypass khóa tài khoản bằng biến thể chữ hoa/thường hoặc khoảng trắng trên `email` (`  FR02_TC36@FR02TEST.LOCAL  `) | Model limitations & Characteristics of the API | AI coi `email` là chuỗi tĩnh nên chỉ kiểm tra `S3 (Locked)` bằng đúng chuỗi seed; SQLite so sánh `=` phân biệt hoa/thường (`BINARY` collation) nếu không chuẩn hóa `LOWER(TRIM(email))`. |
| `FR02-TC37` | State Transition (Cross-Account Isolation) | Cô lập trạng thái khóa giữa hai tài khoản độc lập (User A bị khóa không ảnh hưởng User B đăng nhập) | Prompt quality | Prompt nhấn mạnh mỗi test case tự dựng 1 tập dữ liệu độc lập cho 1 tài khoản, khiến AI chỉ mô hình hóa FSM đơn người dùng (single-actor) và bỏ qua multi-tenant side effects. |
| `FR02-TC38` | Security + State Transition (Concurrency) | Race Condition (TOCTOU) trên bộ đếm `login_attempts` khi gửi đồng thời 5 request sai mật khẩu | Model limitations & Characteristics of the API | AI mặc định tư duy luồng tuần tự (request → response nối tiếp theo Postman/Newman), ít tự sinh kịch bản đồng thời cho endpoint đọc–tính–ghi trên CSDL nếu không yêu cầu rõ. |
| `FR02-TC39` | Security + Protocol Robustness | Gửi JSON hỏng cú pháp (Malformed JSON) hoặc sai `Content-Type` (`text/plain`) kiểm tra rò rỉ Stack Trace | Prompt quality & Characteristics of the API | Prompt ấn định `Body (JSON)` và nhấn mạnh JSON Schema (`TC31`–`TC35`), nên AI giả định payload luôn parse được, bỏ qua lớp parser HTTP (`body-parser` Express dễ trả HTML stack trace). |
| `FR02-TC40` | Security (Cross-Endpoint JWT) | Giả mạo / chỉnh sửa JWT Token (`tampered payload` & `alg: none`) qua header `Authorization: Bearer` trên endpoint cần xác thực | Prompt quality & Characteristics of the API | Prompt khoanh vùng chặt vào `POST /api/login`, khiến AI chỉ kiểm tra định dạng/claim JWT trả về (`FR02-TC28`) mà bỏ sót vế kiểm thử liên endpoint trong đặc tả `FR-02`. |

- **Cập nhật DB Script:** [tests/fr02/fr02-db-manager.js](tests/fr02/fr02-db-manager.js) đã mở rộng hỗ trợ seed đa người dùng (mảng `dbSeed` cho `FR02-TC37`) và kiểm tra `byEmail` / `min_login_attempts` (tổng cộng 32 bản ghi `users` độc lập trên 31/40 TCs).

### 3.4 Bước 4: Execute với Postman + Newman (ID 6)

#### 3.4.1 Tài nguyên thực thi & Báo cáo đầu ra
- **Postman Collection:** [tests/fr02/postman/FR02-Login-and-Account-Lockout.postman_collection.json](tests/fr02/postman/FR02-Login-and-Account-Lockout.postman_collection.json) (`FR-02: Login and account lockout`, 5 thư mục, 45 request items bao phủ đủ 40 TCs, 100% request có Pre-request Script gắn `X-Student-Id: 23120352` + ký HMAC-SHA256 và Post-response Script dùng `pm.test()` / `pm.expect()` + `Ajv`).
- **Postman Environment:** [tests/fr02/postman/EShop-Local.postman_environment.json](tests/fr02/postman/EShop-Local.postman_environment.json) (`EShop Local - FR-02`, `baseUrl = http://localhost:3000`, `studentId = 23120352`).
- **Script tự động chạy Newman & tổng hợp JSON:** [tests/fr02/run-fr02-newman.js](tests/fr02/run-fr02-newman.js).
- **Kết quả xuất JSON & HTML:**
  - Newman HTML Report (`htmlextra`): [tests/fr02/results/fr02-newman-report.html](tests/fr02/results/fr02-newman-report.html)
  - Newman raw JSON: [tests/fr02/results/fr02-newman-raw.json](tests/fr02/results/fr02-newman-raw.json)
  - Kết quả tổng hợp từng testcase (40 TCs — API + DB): [tests/fr02/results/fr02-testcases-results.json](tests/fr02/results/fr02-testcases-results.json)
  - Bản xuất Postman Runner GUI: [tests/fr02/postman/FR-02- Login and account lockout.postman_test_run.json](tests/fr02/postman/FR-02-%20Login%20and%20account%20lockout.postman_test_run.json)
- **Ảnh chụp bằng chứng Postman GUI:** [evidences/fr02-collection-postman.png](evidences/fr02-collection-postman.png), [evidences/fr02-env-postman.png](evidences/fr02-env-postman.png), [evidences/postman-script.png](evidences/postman-script.png), [evidences/postman-payload.png](evidences/postman-payload.png), [evidences/fr02-result-postman.png](evidences/fr02-result-postman.png).

![FR-02 Postman Collection](evidences/fr02-collection-postman.png)
![FR-02 Postman Environment](evidences/fr02-env-postman.png)
![FR-02 Postman Scripts](evidences/postman-script.png)
![FR-02 Postman Payload](evidences/postman-payload.png)
![FR-02 Postman Runner Result](evidences/fr02-result-postman.png)

#### 3.4.2 Các bước chạy kiểm thử (Execution Steps)

1. **Khởi động SUT cục bộ (`http://localhost:3000`):**
   ```bash
   cd eshop-sut/backend && npm start
   ```
   *(Lưu ý: `eshop-sut/backend/database.js` chạy `initDatabase()` khi khởi động server, nên bước seed dữ liệu luôn thực hiện sau khi backend đã sẵn sàng.)*

2. **Chạy tự động toàn trình bằng Newman + xuất JSON + kiểm tra DB (khuyến nghị):**
   ```bash
   node submission/tests/fr02/run-fr02-newman.js
   ```
   Script tự động thực hiện tuần tự 5 bước khép kín:
   - `[1/5]` Kiểm tra/làm nóng Newman CLI (`npx --yes newman --version`) trước khi seed để tránh trễ thời gian khóa `lockedUntilOffsetSec = 25s`.
   - `[2/5]` Nạp 32 tài khoản test độc lập vào SQLite (`node submission/tests/fr02/fr02-db-manager.js seed`).
   - `[3/5]` Chạy Newman trên `http://localhost:3000` với `--reporters cli,json --reporter-json-export submission/tests/fr02/results/fr02-newman-raw.json`.
   - `[4/5]` Kiểm chứng hậu điều kiện tầng CSDL (`node submission/tests/fr02/fr02-db-manager.js verify`) ngay sau khi Newman kết thúc.
   - `[5/5]` Dọn sạch 32 bản ghi test khỏi SQLite (`node submission/tests/fr02/fr02-db-manager.js cleanup`, giữ nguyên 2 tài khoản mặc định `admin@eshop.com`, `test@eshop.com`) và tổng hợp kết quả 40 TCs ra `submission/tests/fr02/results/fr02-testcases-results.json`.

3. **Chạy thủ công trên Postman Desktop (tùy chọn để chụp ảnh GUI / Console):**
   - Import 2 file trong `submission/tests/fr02/postman/` vào Postman, chọn Environment `EShop Local - FR-02`.
   - Chạy `node submission/tests/fr02/fr02-db-manager.js seed` $\rightarrow$ mở **Collection Runner** trên collection `FR-02: Login and account lockout` $\rightarrow$ bấm **Run** $\rightarrow$ chạy `node submission/tests/fr02/fr02-db-manager.js verify` $\rightarrow$ chạy `node submission/tests/fr02/fr02-db-manager.js cleanup`.

#### 3.4.3 Tổng quan kết quả thực thi (từ `fr02-testcases-results.json`)

| Chỉ số | Kết quả | Ghi chú |
| --- | :---: | --- |
| **Thời điểm thực thi** | `2026-12-07T09:48:31Z` | Thực thi cục bộ trên `http://localhost:3000` |
| **Anti-AI-Cheat `X-Student-Id: 23120352`** | **49 / 49 requests (100%)** | Gồm 45 request items + 4 concurrent sub-requests (`FR02-TC38`) |
| **Pre-request / Test Scripts** | **90/90 & 45/45 (0 lỗi script)** | Không có lỗi cú pháp hay runtime |
| **Postman Assertions (`pm.test`)** | **84 PASS / 9 FAIL (tổng 93)** | Khớp tuyệt đối giữa Newman JSON và Postman Runner GUI (`84/9`) |
| **Kết quả tầng API (40 TCs)** | **34 PASS / 6 FAIL** | 6 TC FAIL ở tầng API: `TC22`, `TC23`, `TC28`, `TC31`, `TC36`, `TC39` |
| **Kết quả tầng DB (23 TCs có post-check)** | **16 PASS / 7 FAIL** | 7 TC FAIL ở tầng DB: `TC09`, `TC13`, `TC14`, `TC15`, `TC21`, `TC23`, `TC26` |
| **Kết quả tổng hợp (40 TCs = API + DB)** | **28 PASS / 12 FAIL** | Toàn bộ 12 TC FAIL đều xuất phát từ bug thật trong `eshop-sut/backend/server.js` (`TC23` fail cả 2 tầng) |

#### 3.4.4 Bảng tổng hợp kết quả từng Testcase (`FR02-TC01` – `FR02-TC40`)

| TC ID | Kỹ thuật | HTTP Status | Assertions | API | DB | Tổng hợp | Ghi chú / Nguyên nhân FAIL (trích từ JSON) |
| --- | --- | :---: | :---: | :---: | :---: | :---: | --- |
| `FR02-TC01` | Domain Partitioning (Valid) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC02` | Domain Partitioning (Valid) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC03` | Domain Partitioning (Invalid) | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC04` | Domain Partitioning (Invalid) | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC05` | Domain Partitioning (Invalid) | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC06` | BVA (Email Min Length = 6) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC07` | BVA (Email Max Length = 254) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC08` | Domain Partitioning (Missing) | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC09` | Domain Partitioning (Invalid) | `401` | `2/2` | PASS | **FAIL** | **FAIL** | `[DB]` `login_attempts`: kỳ vọng `1`, thực tế `2` (SUT cộng `+2`). |
| `FR02-TC10` | BVA (Password Min = 8) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC11` | BVA (Password Empty = 0) | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC12` | BVA (Password Max = 128) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC13` | State Transition (`S0->S1`) | `401` | `2/2` | PASS | **FAIL** | **FAIL** | `[DB]` `login_attempts`: kỳ vọng `1`, thực tế `2`. |
| `FR02-TC14` | State Transition (`S1->S2`) | `401` | `2/2` | PASS | **FAIL** | **FAIL** | `[DB]` `login_attempts`: kỳ vọng `2` (`locked_until=null`), thực tế `3` và khóa sớm (`locked_until` khác `null`). |
| `FR02-TC15` | State Transition (`S2->S3`) | `401` | `2/2` | PASS | **FAIL** | **FAIL** | `[DB]` `login_attempts`: kỳ vọng `3`, thực tế `4`; thời gian khóa kỳ vọng `25s..35s`, thực tế `179s` (~180s). |
| `FR02-TC16` | State Transition (`S3->S3`) | `403` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC17` | State Transition (`S3->S3`) | `403` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC18` | State Transition (`S1->S0`) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC19` | State Transition (`S2->S0`) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC20` | State Transition (`S4->S0`) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC21` | State Transition (`S4->S1`) | `401` | `2/2` | PASS | **FAIL** | **FAIL** | `[DB]` Sau hết hạn khóa, sai 1 lần kỳ vọng `login_attempts=1`, `locked_until=null`; thực tế `login_attempts=5` và bị khóa lại ngay. |
| `FR02-TC22` | Security (`SEC-01`) | `200` | `1/3` | **FAIL** | N/A | **FAIL** | `[API]` Object `user` trong response rò rỉ trường `password` và `reset_token`. |
| `FR02-TC23` | Security (`SEC-01`) | `200` | `1/2` | **FAIL** | **FAIL** | **FAIL** | `[API]` Response chứa mật khẩu plaintext `'AuditPass1!'`; `[DB]` cả `fr02_tc23` lẫn tài khoản SUT `test@eshop.com` đều lưu `PLAINTEXT`. |
| `FR02-TC24` | Security (`SEC-05` SQLi) | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC25` | Security (`SEC-05` SQLi) | `401` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC26` | Security (`SEC-05` SQLi) | `401` | `2/2` | PASS | **FAIL** | **FAIL** | `[DB]` SQLi bị chặn đúng (`401`), nhưng `login_attempts` tăng thành `2` thay vì `1`. |
| `FR02-TC27` | Security (`SEC-04` XSS) | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC28` | Security (`SEC-02` JWT) | `200, 200` | `4/5` | **FAIL** | N/A | **FAIL** | `[API]` JWT dùng gọi `GET /api/orders/my-orders` trả `200`, nhưng payload thiếu claim hết hạn `exp`. |
| `FR02-TC29` | Security (Anti-Enumeration) | `401` | `3/3` | PASS | N/A | **PASS** | OK |
| `FR02-TC30` | Security (`SEC-03`/`06`) | `200` | `2/2` | PASS | PASS | **PASS** | OK |
| `FR02-TC31` | Schema Validation (`200`) | `200` | `1/2` | **FAIL** | N/A | **FAIL** | `[API]` Vi phạm JSON Schema `loginSuccess200` do `user` chứa `password` và `reset_token`. |
| `FR02-TC32` | Schema Validation (`401`) | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC33` | Schema Validation (`403`) | `403` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC34` | Schema & Type Safety | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC35` | Schema & Protocol (`{}`) | `401` | `2/2` | PASS | N/A | **PASS** | OK |
| `FR02-TC36` | Extended (Case/Trim Bypass) | `401` | `1/2` | **FAIL** | PASS | **FAIL** | `[API]` Tài khoản đang khóa gửi email chữ hoa/khoảng trắng trả `401` thay vì `403` (thiếu `LOWER(TRIM(email))`). |
| `FR02-TC37` | Extended (Cross-Account) | `403, 200` | `4/4` | PASS | PASS | **PASS** | OK |
| `FR02-TC38` | Extended (Concurrency) | `403 x5` | `3/3` | PASS | PASS | **PASS** | OK |
| `FR02-TC39` | Extended (Malformed/MIME) | `400, 500` | `1/4` | **FAIL** | N/A | **FAIL** | `[API]` Malformed JSON (`400`) và `text/plain` (`500`) đều trả `text/html` HTML Stack Trace thay vì JSON sạch `400/415`. |
| `FR02-TC40` | Extended (JWT Tamper/`none`) | `200, 403, 403` | `5/5` | PASS | N/A | **PASS** | OK |

> **Lưu ý đồng bộ endpoint xác thực:** Trong `eshop-sut/backend/server.js`, endpoint xác thực đơn hàng sử dụng middleware `authenticateToken` là `GET /api/orders/my-orders` (không có `GET /api/orders`), do đó các bước kiểm tra JWT liên endpoint (`FR02-TC28b`, `FR02-TC40b`, `FR02-TC40c`) trong Postman Collection gọi đúng `GET {{baseUrl}}/api/orders/my-orders`.


---

## 4. API 2 — `FR-09`: Discount coupons (ID 7–10)

### 4.1 Bước 1: Generate với AI (ID 7)

Đã thiết kế **đúng 35 test cases cho mỗi API** thuộc `FR-09: Mã Giảm Giá (Coupon)` — tổng cộng **70 test cases độc lập** — đối chiếu chặt chẽ 5 điều kiện `C1`–`C5`, công thức giảm giá (`percent`/`fixed`), yêu cầu bảo mật `SEC-01`–`SEC-07` (`eshop-sut/README.md`) và đặc tả API (`eshop-sut/api_specification.md` §5.1, `eshop-sut/backend/server.js` dòng 363–454):

- **Tài liệu đặc tả đầy đủ:** [`tests/fr09/fr09-testcases-spec.md`](tests/fr09/fr09-testcases-spec.md)
- **Dữ liệu kiểm thử chuẩn hóa:** [`tests/fr09/fr09-testdata.json`](tests/fr09/fr09-testdata.json) (**70 TCs** = 35 `POST /api/apply-coupon` + 35 `POST /api/coupon-usage`)
- **Script quản lý DB độc lập (Direct SQLite):** [`tests/fr09/fr09-db-manager.js`](tests/fr09/fr09-db-manager.js) (`seed`, `cleanup`, `verify`, `status` hỗ trợ `--tc` & `--api`; không dùng chuỗi HTTP request dựng điều kiện; bảo vệ tuyệt đối 2 tài khoản gốc và 4 mã gốc `SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED`)

| API Endpoint | Domain Partitioning & BVA | State Transitions (`C5`) | Security (`SEC-01`–`SEC-07`) | Schema & Protocol | Tổng |
| --- | :---: | :---: | :---: | :---: | :---: |
| **`POST /api/apply-coupon`** (`FR09-AC-TC01`–`TC35`) | 15 | 7 | 8 | 5 | **35** |
| **`POST /api/coupon-usage`** (`FR09-CU-TC01`–`TC35`) | 12 | 9 | 9 | 5 | **35** |
| **Tổng cộng (`FR-09`)** | **27** | **16** | **17** | **10** | **70** |

**Kiểm chứng dữ liệu độc lập:** Chạy thực tế `seed` → `status` → `verify` → `cleanup` → `status` bằng `fr09-db-manager.js` trên `eshop-sut/backend/database.sqlite` xác nhận dựng đủ **71 users duy nhất** (`0` trùng lặp), **56 coupons duy nhất** (`0` trùng lặp), **21 bản ghi `coupon_usage`** tiền điều kiện, bảo toàn `2/2` users gốc & `4/4` coupons gốc, và dọn sạch về `0/71`, `0/56`, `0` sau khi chạy.

### 4.2 Bước 2: Audit — Human Review (ID 8)

Sinh viên đã rà soát toàn bộ **70/70 test cases** do AI sinh (`35` cho `POST /api/apply-coupon` và `35` cho `POST /api/coupon-usage`), đối chiếu với 5 điều kiện `C1`–`C5`, công thức giảm giá (`percent`/`fixed`), yêu cầu bảo mật `SEC-01`–`SEC-07` và đặc tả JSON Schema (`api_specification.md` §5.1). Bảng đối chiếu chi tiết nằm tại [`tests/fr09/fr09-testcases-spec.md`](tests/fr09/fr09-testcases-spec.md#7-kết-quả-human-audit--bước-2-id-8-cho-70-test-cases-ai-sinh):

| API Endpoint | `VALID` | `INCOMPLETE` | `INVALID` | Tổng | Nhận xét |
| --- | :---: | :---: | :---: | :---: | --- |
| **`POST /api/apply-coupon`** (`FR09-AC-TC01`–`TC35`) | **35** | 0 | 0 | **35** | 100% đúng đặc tả `C1`–`C5`, công thức giảm giá, bảo mật & schema. |
| **`POST /api/coupon-usage`** (`FR09-CU-TC01`–`TC35`) | **35** | 0 | 0 | **35** | 100% đúng trạng thái `C5`, xác thực JWT, kiểm tra đầu vào & hậu kiểm DB. |
| **Tổng cộng (`FR-09`)** | **70** | **0** | **0** | **70** | **Không có TC sai/thiếu; phát hiện 10 khoảng trống cần bổ sung ở Bước 3.** |

### 4.3 Bước 3: Extend — Test cases sinh viên bổ sung (ID 9)

Sinh viên bổ sung **10 test cases mới (5 cho mỗi API)** — nâng tổng số test cases `FR-09` lên **80 test cases** (`40` `POST /api/apply-coupon` + `40` `POST /api/coupon-usage`), cập nhật vào [`tests/fr09/fr09-testdata.json`](tests/fr09/fr09-testdata.json) (`80` users, `65` coupons, `21` precondition usages; đã xác thực `seed` → `verify` → `cleanup` sạch `0/80`, `0/65`):

| TC ID | API | Kỹ thuật / Nhóm | Tình huống kiểm thử bổ sung | Nguyên nhân AI bỏ sót (Why AI Missed Them) |
| --- | --- | --- | --- | --- |
| `FR09-AC-TC36` | `apply-coupon` | Equivalence Partitioning (Normalization) | Chuẩn hóa `code` chữ thường & khoảng trắng đầu/cuối (`" fr09_ac_tc36 "`) | **Model limitations & API characteristics:** AI chỉ thử khớp chính xác/rỗng/không tồn tại, bỏ qua thói quen copy-paste và so sánh phân biệt hoa-thường mặc định của SQLite. |
| `FR09-AC-TC37` | `apply-coupon` | BVA & Required Field Validation | Thiếu `total_amount` (Variant A) & biên `total_amount = 0` với `min = 0` (Variant B) | **Model limitations:** AI chỉ thử số âm (`-100000`) và chuỗi sai kiểu, bỏ sót biên `0` và trường hợp thiếu field bắt buộc hoàn toàn. |
| `FR09-AC-TC38` | `apply-coupon` | Decision Table / Multi-condition Priority | Vi phạm đồng thời `C2` (hết hạn) + `C3` (chưa đủ ngưỡng); kỳ vọng ưu tiên báo `C2` | **Model limitations & Prompt quality:** AI sinh test cô lập 1 điều kiện/TC (1-way testing), không kiểm tra thứ tự ưu tiên lỗi đa điều kiện trong `server.js`. |
| `FR09-AC-TC39` | `apply-coupon` | State / Side-Effect Verification | Tính Idempotent khi gọi `apply-coupon` 3 lần liên tiếp (`max=1`, DB `usage=0`) | **Prompt quality & Model limitations:** Bộ 35 TC chỉ gửi 1 request/TC, chưa kiểm chứng thao tác preview nhiều lần trước checkout không tiêu thụ lượt `C5`. |
| `FR09-AC-TC40` | `apply-coupon` | Protocol & Error Handling (`SEC-01`) | Malformed JSON & sai `Content-Type: text/plain` (kỳ vọng JSON `400/415`, không HTML stack trace) | **Prompt quality & API characteristics:** Nhóm Schema chỉ thử JSON hợp lệ cú pháp, bỏ sót lỗi tầng parser/middleware `body-parser` của Express. |
| `FR09-CU-TC36` | `coupon-usage` | Concurrency / TOCTOU | Race Condition: gửi song song 5 requests khi còn 1 lượt (`0/1` → đúng 1 `200`, DB `count=1`) | **Model limitations & API characteristics:** Nhóm State Transition chạy tuần tự 1 request/lần, bỏ sót tranh chấp đồng thời TOCTOU trên giới hạn lượt dùng. |
| `FR09-CU-TC37` | `coupon-usage` | Type Coercion / Input Validation | Ép kiểu ngầm trên `coupon_id`: `true`, `[1]`, `"1"` (từ chối `400`, tránh SQLite ép `true -> 1`) | **Model limitations & API characteristics:** AI chỉ thử `1.5`, `null`, SQLi/XSS, object; bỏ sót các kiểu dễ bị JS/SQLite ép kiểu ngầm (boolean, array, numeric string). |
| `FR09-CU-TC38` | `coupon-usage` | Security / Data Integrity (`SEC-02`) | Orphaned JWT: JWT hợp lệ còn hạn cho user không còn tồn tại trong DB (`id=999999`) | **Model limitations & API characteristics:** Nhóm JWT chỉ kiểm tra mật mã (chữ ký, `exp`, `alg: none`), bỏ sót kiểm tra tồn tại thực thể user khi SQLite tắt `foreign_keys`. |
| `FR09-CU-TC39` | `coupon-usage` | Protocol & Crash Resistance (`SEC-01`) | Sai `Content-Type: text/plain` / body rỗng khiến `req.body === undefined` (`server.js:445` dễ crash `500`) | **API characteristics & Prompt quality:** Bộ 35 TC chỉ thử `{}` với `application/json`, bỏ sót lỗi `TypeError` destructuring khi `req.body` là `undefined`. |
| `FR09-CU-TC40` | `coupon-usage` | Cross-Endpoint / E2E Consistency | Đồng bộ liên API: `apply-coupon` (`200`) → `coupon-usage` (`200`) → `apply-coupon` (`400`, `C5`) | **Prompt quality:** Yêu cầu tách 35 TC độc lập cho từng API khiến AI không sinh luồng kiểm chứng đồng bộ trạng thái `coupon_usage` giữa 2 endpoint. |

### 4.4 Bước 4: Execute với Postman + Newman (ID 10)

Đã xây dựng và thực thi hoàn chỉnh bộ **Postman Collection**, **Postman Environment** và **script Newman tổng hợp JSON** cho toàn bộ **80 test cases** của `FR-09` trên SUT cục bộ (`http://localhost:3000`):

- **Postman Collection:** [`tests/fr09/FR09-Discount-Coupons.postman_collection.json`](tests/fr09/FR09-Discount-Coupons.postman_collection.json) (tên `FR-09: Discount coupons`, Postman v2.1.0, **2 thư mục API × 5 nhóm kỹ thuật**, **89 request items** bao phủ 80 TCs; 100% có Pre-request Script gắn `X-Student-Id: 23120352`, ký `X-Request-Signature` HMAC-SHA256, sinh JWT theo `auth.mode` & giải mã ID động; 100% có Post-response Tests dùng `pm.test()`, `pm.expect()`, `Ajv` JSON Schema).
- **Postman Environment:** [`tests/fr09/EShop-Local-FR09.postman_environment.json`](tests/fr09/EShop-Local-FR09.postman_environment.json) (`EShop Local - FR-09`, 10 biến gồm `baseUrl`, `studentId: 23120352`, `signingSecret`, `jwtSecret`, `userIdsJson`, `userRolesJson`, `couponIdsJson`).
- **Script tự động hóa & tổng hợp JSON:** [`tests/fr09/run-fr09-newman.js`](tests/fr09/run-fr09-newman.js) (kèm generator [`tests/fr09/generate-fr09-postman.js`](tests/fr09/generate-fr09-postman.js)).
- **Kết quả JSON & HTML xuất ra:**
  - Newman HTML Report (`htmlextra`): [`tests/fr09/results/fr09-newman-report.html`](tests/fr09/results/fr09-newman-report.html)
  - Raw Newman JSON: [`tests/fr09/results/fr09-newman-raw.json`](tests/fr09/results/fr09-newman-raw.json)
  - Tổng hợp theo từng testcase (80/80 TCs): [`tests/fr09/results/fr09-testcases-results.json`](tests/fr09/results/fr09-testcases-results.json)
- **Ảnh chụp bằng chứng Postman GUI:** [`evidences/fr09-collection-postman.png`](evidences/fr09-collection-postman.png), [`evidences/fr09-env-postman.png`](evidences/fr09-env-postman.png), [`evidences/fr09-result-postman.png`](evidences/fr09-result-postman.png).

![FR-09 Postman Collection](evidences/fr09-collection-postman.png)
![FR-09 Postman Environment](evidences/fr09-env-postman.png)
![FR-09 Postman Runner Result](evidences/fr09-result-postman.png)

#### Quy trình chạy thực tế

1. **Cách 1 — Tự động trọn gói (khuyến nghị):**
   ```bash
   # Terminal 1: Khởi động SUT backend tại http://localhost:3000
   node eshop-sut/backend/server.js

   # Terminal 2: Seed + Export ID động + Chạy Newman + Verify DB + Cleanup + Xuất JSON 80 TCs
   node submission/tests/fr09/run-fr09-newman.js
   ```
2. **Cách 2 — Chạy trên Postman Desktop GUI:**
   ```bash
   # Bước 1: Seed SQLite và đồng bộ userIdsJson/couponIdsJson vào Environment
   node submission/tests/fr09/fr09-db-manager.js seed --export-env submission/tests/fr09/EShop-Local-FR09.postman_environment.json
   # Bước 2: Import FR09-Discount-Coupons.postman_collection.json & EShop-Local-FR09.postman_environment.json → Run Collection
   # Bước 3: Kiểm tra DB và dọn sạch sau khi chạy
   node submission/tests/fr09/fr09-db-manager.js verify && node submission/tests/fr09/fr09-db-manager.js cleanup
   ```

#### Chỉ số Tổng quan Thực thi (`fr09-testcases-results.json`)

| Chỉ số | `POST /api/apply-coupon` (40 TCs) | `POST /api/coupon-usage` (40 TCs) | Tổng `FR-09` (80 TCs) |
| --- | :---: | :---: | :---: |
| **HTTP Requests gửi đi (Newman)** | 44 | 49 *(gồm 4 `pm.sendRequest` ở `TC36`)* | **93** (`93/93` mang `X-Student-Id: 23120352`) |
| **Pre-request / Test Scripts** | 88 / 44 | 90 / 45 | **178 pre-request / 89 test scripts** |
| **Assertions (`pm.test()`)** | — | — | **237/326 PASS** (`89` FAIL — 100% do lỗi thật của SUT) |
| **Kết quả tầng API (theo TC)** | **24/40 PASS** (`16` FAIL) | **21/40 PASS** (`19` FAIL) | **45/80 PASS** (`35` FAIL) |
| **Kết quả tầng DB (`verify`)** | **5/5 PASS** (`0` FAIL) | **20/38 PASS** (`18` FAIL) | **25/43 PASS** (`18` FAIL) |
| **Kết quả Tổng hợp (API + DB)** | **24/40 PASS** (**16 FAIL**) | **21/40 PASS** (**19 FAIL**) | **45/80 PASS** (**35 FAIL**) |
| **Trạng thái CSDL sau `cleanup`** | `0/80` test users, `0/65` test coupons, `0` usages | Dữ liệu gốc SUT nguyên vẹn (`2/2` users, `4/4` coupons) | **CLEAN** |

#### Phân nhóm 35 Test Cases FAIL (100% là Lỗi Thực Tế của SUT)

| # | Nhóm lỗi thực tế phát hiện tại SUT (`eshop-sut/backend/server.js`) | API | Mã TCs FAIL (35 TCs) |
| :---: | --- | --- | --- |
| 1 | **Sai công thức giảm giá `percent`:** dùng `Math.floor(total_amount * (1 - discount_value))` thay vì `total * discount_value / 100`, sinh `discount_amount` âm (`-4,500,000`) và `final_amount` phóng đại (`5,000,000`) | `apply-coupon` | `AC-TC01`, `TC09`, `TC10`, `TC12`, `TC31` (5 TCs) |
| 2 | **Sai toán tử điều kiện `C3`:** kiểm tra `total_amount > min_order_amount` thay vì `>=`, từ chối đơn đúng bằng ngưỡng (`300,000 = 300,000` và `0 = 0`) | `apply-coupon` | `AC-TC08`, `AC-TC37` (2 TCs) |
| 3 | **Cho phép `final_amount` âm:** mã `fixed` lớn hơn `total_amount` trả `final_amount = -50,000` thay vì chặn về `0` | `apply-coupon` | `AC-TC13` (1 TC) |
| 4 | **Thiếu xác thực JWT (`C4`, `SEC-02`):** `POST /api/apply-coupon` không gắn `authenticateToken`, chấp nhận request không có JWT / JWT sai chữ ký / JWT hết hạn | `apply-coupon` | `AC-TC23`, `AC-TC24`, `AC-TC25` (3 TCs) |
| 5 | **IDOR & Bypass `C5`:** tin cậy `req.body.user_id` thay vì `req.user.id` từ JWT, bỏ qua kiểm tra `C5` khi không gửi `user_id` | `apply-coupon` | `AC-TC26`, `AC-TC27` (2 TCs) |
| 6 | **Không chuẩn hóa `code` (hoa/thường & khoảng trắng):** `" fr09_ac_tc36 "` bị trả `404` | `apply-coupon` | `AC-TC36` (1 TC) |
| 7 | **Sai thứ tự ưu tiên lỗi đa điều kiện (`C2` + `C3`):** kiểm tra `min_order_amount` trước `expired_at` nên báo sai lỗi chưa đủ ngưỡng cho mã đã hết hạn | `apply-coupon` | `AC-TC38` (1 TC) |
| 8 | **Express crash `500` & lộ HTML Stack Trace (`SEC-01`):** Malformed JSON hoặc `Content-Type: text/plain` / body rỗng gây `TypeError` và trả `text/html` | Cả 2 API | `AC-TC40`, `CU-TC39` (2 TCs) |
| 9 | **Không validate `coupon_id` trên `POST /api/coupon-usage`:** chấp nhận `coupon_id` không tồn tại, `is_active=0`, hết hạn, `0`, `-1`, `1.5`, `INT32_MAX`, `{}`, `null`, SQLi, XSS, object, boolean `true`, array `[1]`, string `"1"` và chèn dòng rác vào `coupon_usage` | `coupon-usage` | `CU-TC04`–`TC12`, `TC28`, `TC29`, `TC34`, `TC37` (13 TCs) |
| 10 | **Không kiểm soát giới hạn lượt dùng `C5` & Race Condition TOCTOU:** cho phép ghi vượt `max_uses_per_user` tuần tự lẫn đồng thời (5/5 requests song song đều trả `200`, DB ghi 5 dòng) | `coupon-usage` | `CU-TC14`, `TC17`, `TC19`, `TC36` (4 TCs) |
| 11 | **Chấp nhận Orphaned JWT (`SEC-02`):** JWT cho user không tồn tại (`id=999999`) vẫn trả `200` và chèn bản ghi mồ côi vào `coupon_usage` | `coupon-usage` | `CU-TC38` (1 TC) |

---

## 5. API 3 — `FR-17`: Coupon management (CRUD) (ID 11–14)

### 5.1 Bước 1: Generate với AI (ID 11)
- **Phạm vi & số lượng:** Đã thiết kế đúng **35 test cases cho mỗi API** — tổng cộng **105 test cases độc lập** cho `FR-17: Coupon management (CRUD)` (triển khai song song qua 3 sub-agents độc lập cho từng endpoint để đảm bảo độ sâu và nhất quán):
  - **API 3A — `GET /api/coupons` (`35 TCs`: `FR17-GET-TC01` – `FR17-GET-TC35`):** `12` Domain Partitioning & BVA, `9` State Transitions (số lượt dùng `0/1` → `3/2`, đa user, idempotency, sau xóa), `9` Security Testing (`FR-12`, `SEC-01`–`SEC-05`, bao gồm role escalation `role='user'`), `5` Schema Validation & Protocol.
  - **API 3B — `POST /api/admin/coupons` (`35 TCs`: `FR17-POST-TC01` – `FR17-POST-TC35`):** `16` Domain Partitioning & BVA trên đủ 6 trường bắt buộc (`code`, `type`, `discount_value`, `min_order_amount`, `expired_at`, `max_uses_per_user`), `6` State Transitions (tạo mới `0/1`, `0/5`, trùng mã tại trạng thái `0/1`, `1/1`, `is_active=0`, mã quá khứ), `8` Security Testing (`FR-12`, `SEC-01`–`SEC-06`), `5` Schema Validation & Protocol.
  - **API 3C — `DELETE /api/admin/coupons/:id` (`35 TCs`: `FR17-DEL-TC01` – `FR17-DEL-TC35`):** `12` Domain Partitioning & BVA (xóa theo phân loại mã và biên `:id`: `999999`, `0`, `-1`, `"abc"`, `"1.5"`, `INT32_MAX`, cô lập xóa mục tiêu), `9` State Transitions (`0/1` → `3/2`, đa user, cô lập `coupon_usage`, `Deleted -> Delete Again`), `9` Security Testing (`FR-12`, `SEC-01`–`SEC-05`), `5` Schema Validation & Protocol.
- **Đặc tả chi tiết & Dữ liệu chuẩn hóa:**
  - Đặc tả đầy đủ 105 TCs, sơ đồ State Machine & JSON Schemas (Draft-07): [`submission/tests/fr17/fr17-testcases-spec.md`](tests/fr17/fr17-testcases-spec.md).
  - Tập test data JSON chuẩn hóa: [`submission/tests/fr17/fr17-testdata.json`](tests/fr17/fr17-testdata.json) (**115 users** + **67 seeded coupons** + **28 `cleanupCouponCodes`** + **24 usages**, **0 trùng lặp**, không đụng dữ liệu gốc SUT).
  - Script quản lý test data trực tiếp trên SQLite (không gửi chuỗi HTTP request dựng điều kiện): [`submission/tests/fr17/fr17-db-manager.js`](tests/fr17/fr17-db-manager.js) — đã kiểm chứng vòng đời `seed` → `status` → `verify` → `cleanup` → `status` trên `eshop-sut/backend/database.sqlite` (sạch `0/115` users, `0/95` coupons, `0` usages, bảo toàn `users=2/2`, `coupons=4/4`).

### 5.2 Bước 2: Audit — Human Review (ID 12)

Sinh viên đã rà soát toàn bộ **105/105 test cases** do AI sinh (`35` cho mỗi API `GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id`), đối chiếu với nghiệp vụ `FR-17` (6 trường bắt buộc & vòng đời CRUD), phân quyền Admin `FR-12`, yêu cầu bảo mật `SEC-01`–`SEC-07` và đặc tả JSON Schema (`api_specification.md` §5.2, §6.4). Bảng đối chiếu chi tiết theo từng nhóm nằm tại [`tests/fr17/fr17-testcases-spec.md`](tests/fr17/fr17-testcases-spec.md#8-kết-quả-human-audit--bước-2-id-12-cho-105-test-cases-ai-sinh):

| API Endpoint | `VALID` | `INCOMPLETE` | `INVALID` | Tổng | Nhận xét |
| --- | :---: | :---: | :---: | :---: | --- |
| **`GET /api/coupons`** (`FR17-GET-TC01`–`TC35`) | **35** | 0 | 0 | **35** | 100% đúng đặc tả danh sách Admin, biên thuộc tính, trạng thái lượt dùng, bảo mật & schema. |
| **`POST /api/admin/coupons`** (`FR17-POST-TC01`–`TC35`) | **35** | 0 | 0 | **35** | 100% đúng ràng buộc 6 trường bắt buộc, trạng thái trùng mã, phân quyền Admin & hậu kiểm DB. |
| **`DELETE /api/admin/coupons/:id`** (`FR17-DEL-TC01`–`TC35`) | **35** | 0 | 0 | **35** | 100% đúng biên `:id`, cô lập xóa mục tiêu, trạng thái `coupon_usage`, bảo mật & schema. |
| **Tổng cộng (`FR-17`)** | **105** | **0** | **0** | **105** | **Không có TC sai/thiếu; phát hiện 15 khoảng trống chuyên sâu cần bổ sung ở Bước 3.** |

### 5.3 Bước 3: Extend — Test cases sinh viên bổ sung (ID 13)

Sinh viên bổ sung **15 test cases mới (5 cho mỗi API)** — nâng tổng số test cases `FR-17` lên **120 test cases** (**40 TCs/API**), cập nhật vào [`tests/fr17/fr17-testdata.json`](tests/fr17/fr17-testdata.json) (**131 users**, **79 seeded coupons** + **44 `cleanupCouponCodes`**, **26 usages**; đã kiểm chứng `seed` → `verify` → `cleanup` sạch `0/131`, `0/123`, `0` usages và bảo toàn `2/2` users gốc, `4/4` coupons gốc) và nâng cấp [`tests/fr17/fr17-db-manager.js`](tests/fr17/fr17-db-manager.js) bổ sung hậu kiểm `usageCountByUser` để phát hiện bản ghi mồ côi trong `coupon_usage`:

| TC ID | API | Kỹ thuật / Nhóm | Tình huống kiểm thử bổ sung | Nguyên nhân AI bỏ sót (Why AI Missed Them) |
| --- | --- | --- | --- | --- |
| `FR17-GET-TC36` | `get-coupons` | Security (`SEC-02`) | Sai Auth Scheme: `Authorization: Basic <valid_jwt>` & raw `<valid_jwt>` không có tiền tố `Bearer` | **Model limitations & API characteristics:** Chỉ test thiếu header (`TC22`) và `Bearer ` rỗng (`TC23`), bỏ qua lỗi middleware chỉ cắt `split(' ')[1]`. |
| `FR17-GET-TC37` | `get-coupons` | Security (`SEC-02`, `SEC-03`) | Stale / Orphan Admin Token: JWT chữ ký hợp lệ của Admin đã bị xóa khỏi DB hoặc hạ quyền `role='user'` | **Model limitations & API characteristics:** `TC27` chỉ test `role='user'` đang tồn tại, chưa kiểm tra đối chiếu tồn tại & quyền hiện thời trong DB. |
| `FR17-GET-TC38` | `get-coupons` | BVA | Biên `expired_at = now - 1s` & cận trên/thập phân `discount_value` cho `fixed` (`999999999`, `12.5`) | **Model limitations:** `TC05` mới thử `now + 60s`, `TC04` dùng năm 2020 quá xa; `TC08` chỉ thử cận trên `100` cho `percent`, bỏ sót cận trên `fixed`. |
| `FR17-GET-TC39` | `get-coupons` | Domain Partitioning & BVA | Cận trên độ dài `code` (`255` ký tự) & Unicode/tiếng Việt có dấu (`GIẢM_50%_TẾT`) | **Model limitations:** `TC11` chỉ thử cận dưới 1 ký tự (`"G"`), bỏ sót cận trên độ dài chuỗi và kiểm tra encoding UTF-8 trong JSON. |
| `FR17-GET-TC40` | `get-coupons` | Security (`SEC-07`) & Protocol | Security/Cache Headers (`Cache-Control: no-store`, `X-Content-Type-Options: nosniff`) & sai method `PUT /api/coupons` | **Prompt quality & Model limitations:** Nhóm Schema/Protocol chỉ kiểm tra `Content-Type: application/json`, bỏ sót chống cache dữ liệu admin và sai HTTP method. |
| `FR17-POST-TC36` | `create-coupon` | Domain Partitioning | Thiếu riêng lẻ `discount_value`, `expired_at`, `min_order_amount`, `max_uses_per_user` hoặc `max_uses_per_user: null` | **Model limitations & API characteristics:** Chỉ test thiếu `code` (`TC03`), thiếu `type` (`TC07`) và `{}` (`TC35`), bỏ sót bẫy `max_uses_per_user \|\| 1` trong `server.js`. |
| `FR17-POST-TC37` | `create-coupon` | BVA & Type Safety | BVA âm (`-1`, truthy trong JS!) & thập phân (`1.5`) cho `max_uses_per_user` | **Model limitations & API characteristics:** `TC16` chỉ test `0` (falsy), bỏ sót `-1` (truthy nên ghi thẳng `-1` vào SQLite) và số thực `1.5`. |
| `FR17-POST-TC38` | `create-coupon` | Domain Partitioning / Normalization | `code` toàn khoảng trắng (`"   "`) & trùng `code` khác hoa/thường hoặc có khoảng trắng thừa | **Model limitations & API characteristics:** `TC04` chỉ thử `""`, `TC19`–`TC21` chỉ thử trùng chính xác; bỏ sót chuẩn hóa trim/case-insensitive của SQLite `UNIQUE`. |
| `FR17-POST-TC39` | `create-coupon` | BVA & Security | Cận trên độ dài `code` cực lớn (`10.000` ký tự — DoS) & `type` viết hoa sai quy chuẩn (`"PERCENT"`, `"Fixed"`) | **Model limitations:** `TC06` chỉ thử `"cashback"`, chưa kiểm tra phân biệt hoa/thường của enum `type` và giới hạn kích thước `code`. |
| `FR17-POST-TC40` | `create-coupon` | Protocol & Security (`SEC-01`, `SEC-02`) | Malformed JSON (`{"code":`), `Content-Type: text/plain`, JWT `alg: none` & `Bearer ` rỗng | **Prompt quality & API characteristics:** Bộ POST thiếu `alg: none`/`Bearer ` rỗng so với GET/DELETE và chưa kiểm tra Express parser dễ trả HTML `500`. |
| `FR17-DEL-TC36` | `delete-coupon` | State Transition & DB Integrity | Kiểm tra bản ghi mồ côi (Orphaned Records) trong `coupon_usage` sau khi xóa coupon đã có lượt dùng | **Model limitations & API characteristics:** `TC14`–`TC18` chỉ kiểm tra `coupons` (`couponExists: false`), bỏ sót bảng `coupon_usage` khi SQLite tắt `FOREIGN KEY CASCADE`. |
| `FR17-DEL-TC37` | `delete-coupon` | State Transition / Idempotency | Double-DELETE thật trên cùng 1 ID vừa tồn tại (`Active -> Deleted -> Delete Again`: `200` → `404`) | **Prompt quality & Model limitations:** `TC20` chỉ gọi 1 lần vào ID giả `888888`, chưa thử xóa thật 2 lần liên tiếp trên cùng bản ghi vừa seed. |
| `FR17-DEL-TC38` | `delete-coupon` | BVA | Giá trị số đặc biệt trên `:id` (`99999999999999999999`, `1e2`, `NaN`, `Infinity`) | **Model limitations:** Mới thử `0`, `-1`, `"abc"`, `"1.5"`, `INT32_MAX`; bỏ sót số vượt 64-bit và ký pháp khoa học dễ lọt `isNaN`. |
| `FR17-DEL-TC39` | `delete-coupon` | Domain Partitioning / Parameter Confusion | Truyền mã `code` của coupon đang tồn tại thay vì numeric `:id` (`DELETE /api/admin/coupons/FR17_DEL_TC39`) | **Model limitations:** Chỉ thử chuỗi ngẫu nhiên `"abc"`, bỏ sót lỗi nhầm lẫn phổ biến khi client truyền `code` đang tồn tại thay vì `id`. |
| `FR17-DEL-TC40` | `delete-coupon` | Protocol & Security (`SEC-02`) | Thiếu `:id` (`DELETE /api/admin/coupons/`), xóa bằng Orphan Admin JWT & sai Auth Scheme (`Basic`) | **Prompt quality & API characteristics:** Chưa kiểm tra thiếu path param (tránh HTML 404 của Express) và nguy cơ xóa dữ liệu bằng token admin bị thu hồi/sai scheme. |

### 5.4 Bước 4: Execute với Postman + Newman (ID 14)

Đã xây dựng và thực thi hoàn chỉnh bộ **Postman Collection**, **Postman Environment** và **script Newman tổng hợp JSON** cho toàn bộ **120 test cases** (`40` `GET /api/coupons`, `40` `POST /api/admin/coupons`, `40` `DELETE /api/admin/coupons/:id`) của `FR-17` trên SUT cục bộ (`http://localhost:3000`):

- **Postman Collection:** [`tests/fr17/postman/FR17-Coupon-Management.postman_collection.json`](tests/fr17/postman/FR17-Coupon-Management.postman_collection.json) (tên `FR-17: Coupon management (CRUD)`, Postman v2.1.0, cấu trúc nhất quán `FR-02`: **3 thư mục API × 5 sub-folder đánh số `01 - ...`..`05 - ...`**, **141 request items** bao phủ 120/120 TCs; Collection-level & Per-request Pre-request Scripts gắn `X-Student-Id: 23120352`, `X-Request-*`, `X-TC-Id`, `X-TC-Signature` HMAC-SHA256, sinh JWT động cho đủ 12 `auth.mode` & giải mã `$COUPON_ID:`; 100% có Post-response Tests dùng `pm.test()`, `pm.expect()`, `Ajv` JSON Schema Draft-07).
- **Postman Environment:** [`tests/fr17/postman/EShop-Local.postman_environment.json`](tests/fr17/postman/EShop-Local.postman_environment.json) (`EShop Local - FR-17`, 10 biến gồm `baseUrl`, `studentId: 23120352`, `signingSecret`, `jwtSecret`, `userIdsJson`, `userRolesJson`, `couponIdsJson`, `lastRequestId`, `lastRequestTimestamp`, `lastRequestSignature`).
- **Script tự động hóa & tổng hợp JSON:** [`tests/fr17/run-fr17-newman.js`](tests/fr17/run-fr17-newman.js).
- **Kết quả JSON & HTML xuất ra:**
  - Newman HTML Report (`htmlextra`): [`tests/fr17/results/fr17-newman-report.html`](tests/fr17/results/fr17-newman-report.html)
  - Raw Newman JSON: [`tests/fr17/results/fr17-newman-raw.json`](tests/fr17/results/fr17-newman-raw.json)
  - Tổng hợp theo từng testcase (120/120 TCs): [`tests/fr17/results/fr17-testcases-results.json`](tests/fr17/results/fr17-testcases-results.json)
- **Ảnh chụp bằng chứng Postman GUI:** [`evidences/fr17-collection-postman.png`](evidences/fr17-collection-postman.png), [`evidences/fr17-env-postman.png`](evidences/fr17-env-postman.png), [`evidences/fr17-result-postman.png`](evidences/fr17-result-postman.png).

![FR-17 Postman Collection](evidences/fr17-collection-postman.png)
![FR-17 Postman Environment](evidences/fr17-env-postman.png)
![FR-17 Postman Runner Result](evidences/fr17-result-postman.png)

#### Quy trình chạy thực tế

1. **Cách 1 — Tự động trọn gói (khuyến nghị):**
   ```bash
   # Terminal 1: Khởi động SUT backend tại http://localhost:3000
   node eshop-sut/backend/server.js

   # Terminal 2: Seed + Export ID động + Chạy Newman + Verify DB + Cleanup + Xuất JSON 120 TCs
   node submission/tests/fr17/run-fr17-newman.js
   ```
2. **Cách 2 — Chạy trên Postman Desktop GUI:**
   ```bash
   # Bước 1: Seed SQLite và đồng bộ userIdsJson/couponIdsJson vào Environment
   node submission/tests/fr17/fr17-db-manager.js seed --export-env submission/tests/fr17/postman/EShop-Local.postman_environment.json
   # Bước 2: Import FR17-Coupon-Management.postman_collection.json & EShop-Local.postman_environment.json → Run Collection
   # Bước 3: Kiểm tra DB và dọn sạch sau khi chạy
   node submission/tests/fr17/fr17-db-manager.js verify && node submission/tests/fr17/fr17-db-manager.js cleanup
   ```

#### Chỉ số Tổng quan Thực thi (`fr17-testcases-results.json`)

| Chỉ số | `GET /api/coupons` (40 TCs) | `POST /api/admin/coupons` (40 TCs) | `DELETE /api/admin/coupons/:id` (40 TCs) | Tổng `FR-17` (120 TCs) |
| --- | :---: | :---: | :---: | :---: |
| **HTTP Requests gửi đi (Newman)** | 43 | 52 | 46 | **141** (`141/141` mang `X-Student-Id: 23120352`, `0` req errors) |
| **Pre-request / Test Scripts** | 86 / 43 | 104 / 52 | 92 / 46 | **282 pre-request / 141 test scripts** |
| **Assertions (`pm.test()`)** | — | — | — | **290/408 PASS** (`118` FAIL — 100% do lỗi thật của SUT) |
| **Kết quả tầng API (theo TC)** | **36/40 PASS** (`4` FAIL) | **15/40 PASS** (`25` FAIL) | **25/40 PASS** (`15` FAIL) | **76/120 PASS** (`44` FAIL) |
| **Kết quả tầng DB (`verify`)** | **9/9 PASS** (`0` FAIL) | **20/39 PASS** (`19` FAIL) | **28/31 PASS** (`3` FAIL) | **57/79 PASS** (`22` FAIL) |
| **Kết quả Tổng hợp (API + DB)** | **36/40 PASS** (**4 FAIL**) | **15/40 PASS** (**25 FAIL**) | **24/40 PASS** (**16 FAIL**) | **75/120 PASS** (**45 FAIL**) |
| **Trạng thái CSDL sau `cleanup`** | `0/131` test users, `0/123` test coupons, `0` usages | Dữ liệu gốc SUT nguyên vẹn (`2/2` users, `4/4` coupons) | — | **CLEAN** |

#### Phân nhóm 45 Test Cases FAIL (100% là Lỗi Thực Tế của SUT)

| # | Nhóm lỗi thực tế phát hiện tại SUT (`eshop-sut/backend/server.js`) | API | Mã TCs FAIL (45 TCs) |
| :---: | --- | --- | --- |
| 1 | **Leo thang đặc quyền — thiếu kiểm tra `role === 'admin'` (`FR-12`, `SEC-03`):** Cả 3 endpoint chỉ gắn `authenticateToken` mà không kiểm tra vai trò, cho phép tài khoản `role='user'` xem, tạo mới và xóa vĩnh viễn mã giảm giá | Cả 3 API | `GET-TC27`, `POST-TC26`, `DEL-TC27` (3 TCs) |
| 2 | **Middleware xác thực chấp nhận sai Auth Scheme (`Basic <valid_jwt>`) (`SEC-02`):** `authHeader.split(' ')[1]` không kiểm tra tiền tố `Bearer`, để lọt `Authorization: Basic <jwt>` | `GET`, `DELETE` | `GET-TC36`, `DEL-TC40` (2 TCs) |
| 3 | **Chấp nhận JWT của Admin đã bị xóa khỏi DB hoặc hạ quyền (`Stale/Orphan Admin JWT`) (`SEC-02`, `SEC-03`):** Không truy vấn lại `users` để kiểm tra sự tồn tại và `role` hiện hành | `GET`, `DELETE` | `GET-TC37`, `DEL-TC40` (2 TCs — `DEL-TC40` gộp cùng mục 2) |
| 4 | **Thiếu Security/Cache Headers (`Cache-Control: no-store`, `X-Content-Type-Options: nosniff`) & trả HTML 404 mặc định của Express (`SEC-01`, `SEC-07`):** `PUT /api/coupons` và `DELETE /api/admin/coupons/` trả `text/html` thay vì JSON lỗi sạch | `GET`, `DELETE` | `GET-TC40`, `DEL-TC40` (1 TC mới + `DEL-TC40`) |
| 5 | **Thiếu toàn diện validation các trường bắt buộc & BVA trên `POST /api/admin/coupons` (`FR-17`):** Chấp nhận `200 OK` và ghi vào SQLite khi thiếu/rỗng `code`, `type`, `discount_value`, `expired_at`, `min_order_amount`, `max_uses_per_user`, `{}`, sai `type` (`"cashback"`, `"PERCENT"`, `"Fixed"`), `discount_value <= 0` hoặc `percent = 101`, `min_order_amount = -1`, `expired_at` không hợp lệ/quá khứ, `max_uses_per_user = 0` (bẫy `0 \|\| 1`), `-1` (truthy bị ghi thẳng `-1`), `1.5`, chuỗi không phải số (`"not_a_number"`), `code` toàn khoảng trắng `"   "`, `code` 10.000 ký tự, và lưu payload XSS `<script>` | `POST` | `POST-TC03`, `TC04`, `TC06`–`TC09`, `TC12`, `TC14`–`TC16`, `TC22`, `TC28`, `TC34`–`TC39` (18 TCs) |
| 6 | **Trùng `code` trả HTTP `500` và rò rỉ thông báo lỗi nội bộ `SQLITE_CONSTRAINT` (`SEC-01`, `api_spec §6.4`):** Không bắt lỗi `UNIQUE` để trả `400`/`409` JSON sạch; đồng thời không chuẩn hóa trim/case-insensitive (`"fr17_dup"` vs `"FR17_DUP"`, `" CODE "`) | `POST` | `POST-TC19`–`TC21`, `TC30`, `TC32` (5 TCs; chuẩn hóa ở `POST-TC38`) |
| 7 | **Malformed JSON & sai `Content-Type: text/plain` trên `POST` trả `400`/`500` kèm HTML stack trace (`SEC-01`):** Thiếu JSON error handler và destructuring `req.body` khi `undefined` | `POST` | `POST-TC40` (1 TC) |
| 8 | **`DELETE /api/admin/coupons/:id` không kiểm tra `this.changes === 0` và không validate `:id`:** Luôn trả `200 OK` cho ID không tồn tại (`999999`, `2147483647`, `888888`), xóa lần 2 trên cùng ID (Double-DELETE), biên `0`, `-1`, `"abc"`, `"1.5"`, `99999999999999999999`, `1e2`, `NaN`, `Infinity`, truyền `code` thay vì `id`, và payload SQLi/XSS trên `:id` | `DELETE` | `DEL-TC06`–`TC11`, `TC20`, `TC28`, `TC29`, `TC32`, `TC37`, `TC38`, `TC39` (13 TCs) |
| 9 | **Dữ liệu mồ côi (`Orphaned Records`) trong `coupon_usage` sau khi xóa coupon (`DB Integrity`):** SQLite tắt `FOREIGN KEY CASCADE` và `server.js` chỉ chạy `DELETE FROM coupons WHERE id = ?`, bỏ lại `2` bản ghi mồ côi trong `coupon_usage` (phát hiện bởi `dbPostCheck` ở **Student-Extended TC36**) | `DELETE` | `DEL-TC36` (1 TC) |

---

## 6. Tổng hợp thực thi, Tính năng Postman & Anti-AI-Cheat (ID 16, 17, 19)

### 6.1 Bảng Test Summary (ID 19)

Toàn bộ **240 test cases** của cả 3 API (`FR-02`, `FR-09`, `FR-17`) — bao gồm trạng thái Human Audit, bản sửa các case `INCOMPLETE`, 30 test cases `Student-Extended` kèm lý do AI bỏ sót, kết quả thực thi thực tế từ Newman + hậu kiểm SQLite DB và 26 lỗi thực tế — đã được tổng hợp có công thức tự động (`COUNTIF`/`COUNTIFS`/`SUM`) vào file Excel **[`EShop-API-Test-Cases-and-Summary.xlsx`](EShop-API-Test-Cases-and-Summary.xlsx)** (5 sheets: `Test Summary`, `FR-02 Test Cases`, `FR-09 Test Cases`, `FR-17 Test Cases`, `Bug Summary`; sinh bởi [`tests/generate-excel-report.js`](tests/generate-excel-report.js)).

#### 6.1.1 Bảng tổng hợp theo Tính năng & Endpoint

| Pool | Feature | Endpoint | AI Gen | Audit `VALID` | Audit `INCOMPLETE` (Fixed) | Audit `INVALID` | Student Ext | Total TCs | Newman Reqs (`X-Student-Id`) | Assertions (PASS / Total) | API PASS / FAIL | DB PASS / Checked | Overall PASS / FAIL | Pass Rate |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Pool A** | **FR-02** | `POST /api/login` | 35 | 31 | 4 | 0 | 5 | **40** | 49 (49/49) | 84 / 93 | 34 / 6 | 16 / 23 | **28 / 12** | 70.0% |
| **Pool B** | **FR-09** | `POST /api/apply-coupon` | 35 | 35 | 0 | 0 | 5 | **40** | 44 (44/44) | 124 / 155 | 24 / 16 | 5 / 5 | **24 / 16** | 60.0% |
| **Pool B** | **FR-09** | `POST /api/coupon-usage` | 35 | 35 | 0 | 0 | 5 | **40** | 49 (49/49) | 113 / 171 | 21 / 19 | 20 / 38 | **21 / 19** | 52.5% |
| **Pool C** | **FR-17** | `GET /api/coupons` | 35 | 35 | 0 | 0 | 5 | **40** | 44 (44/44) | 94 / 101 | 36 / 4 | 9 / 9 | **36 / 4** | 90.0% |
| **Pool C** | **FR-17** | `POST /api/admin/coupons` | 35 | 35 | 0 | 0 | 5 | **40** | 49 (49/49) | 94 / 164 | 15 / 25 | 20 / 39 | **15 / 25** | 37.5% |
| **Pool C** | **FR-17** | `DELETE /api/admin/coupons/:id` | 35 | 35 | 0 | 0 | 5 | **40** | 48 (48/48) | 102 / 143 | 25 / 15 | 28 / 31 | **24 / 16** | 60.0% |
| **TOTAL** | **3 APIs** | **6 Endpoints** | **210** | **206** | **4** | **0** | **30** | **240** | **283 (283/283)** | **611 / 827** | **155 / 85** | **98 / 145** | **148 / 92** | **61.7%** |

#### 6.1.2 Phân bổ theo Kỹ thuật Kiểm thử

| Kỹ thuật kiểm thử | FR-02 | FR-09 | FR-17 | Total TCs | Tỷ trọng | Overall PASS | Overall FAIL |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Domain Partitioning & BVA | 12 | 27 | 40 | **79** | 32.9% | 47 | 32 |
| State Transitions | 9 | 16 | 24 | **49** | 20.4% | 37 | 12 |
| Security Testing | 9 | 17 | 26 | **52** | 21.7% | 34 | 18 |
| Schema Validation | 5 | 10 | 15 | **30** | 12.5% | 23 | 7 |
| Extended Cases (Student) | 5 | 10 | 15 | **30** | 12.5% | 7 | **23** |
| **TOTAL** | **40** | **80** | **120** | **240** | **100.0%** | **148** | **92** |

#### 6.1.3 Tổng hợp Lỗi Thực Tế (26 Bugs — GitHub Issues `#1`–`#26`)

| Feature | Total Bugs | Critical | High | Medium | Low | AI + Audit | AI + Extended | Student-Ext Only | GitHub Issues |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **FR-02** | **6** | 1 | 3 | 2 | 0 | 4 | 0 | **2** | `#1` – `#6` |
| **FR-09** | **11** | 5 | 3 | 2 | 1 | 4 | 3 | **4** | `#7` – `#17` |
| **FR-17** | **9** | 2 | 5 | 1 | 1 | 1 | 3 | **5** | `#18` – `#26` |
| **TOTAL** | **26** | **8** | **11** | **5** | **2** | **9** | **6** | **11** | **`#1` – `#26`** |

### 6.2 Danh sách tính năng Postman đã sử dụng (ID 17)

Trong quá trình xây dựng và thực thi bộ kiểm thử cho cả 3 nhóm API (`FR-02`: 40 TCs, `FR-09`: 80 TCs, `FR-17`: 120 TCs — tổng **240 TCs / 275 request items**), các tính năng cốt lõi của **Postman** và **Newman** đã được khai thác thực chất như sau:

| # | Tính năng Postman / Newman | Mục đích & Cách áp dụng trong dự án | Minh chứng cụ thể (File & Số liệu) |
| :---: | --- | --- | --- |
| 1 | **Collections (Schema v2.1.0) & Nested Folders** | Tổ chức 3 bộ test suite độc lập theo từng tính năng (`FR-02`, `FR-09`, `FR-17`), phân nhóm bên trong bằng thư mục lồng nhau theo API endpoint và 5 kỹ thuật kiểm thử (`01 - Domain Partitioning & BVA` đến `05 - Extended Cases`). | [`FR02-Login-and-Account-Lockout.postman_collection.json`](tests/fr02/postman/FR02-Login-and-Account-Lockout.postman_collection.json) (5 folders, 45 items)<br>[`FR09-Discount-Coupons.postman_collection.json`](tests/fr09/FR09-Discount-Coupons.postman_collection.json) (2 API × 5 folders, 89 items)<br>[`FR17-Coupon-Management.postman_collection.json`](tests/fr17/postman/FR17-Coupon-Management.postman_collection.json) (3 API × 5 folders, 141 items) |
| 2 | **Environments & Typed Variables (`default` / `secret`)** | Tách biệt cấu hình môi trường thực thi cục bộ (`baseUrl = http://localhost:3000`, `studentId = 23120352`) và bảo mật các khóa bí mật (`signingSecret`, `jwtSecret`, `defaultPassword`, `adminPassword`) bằng kiểu `secret`. | [`EShop-Local.postman_environment.json`](tests/fr02/postman/EShop-Local.postman_environment.json) (14 biến)<br>[`EShop-Local-FR09.postman_environment.json`](tests/fr09/EShop-Local-FR09.postman_environment.json) (10 biến)<br>[`EShop-Local.postman_environment.json`](tests/fr17/postman/EShop-Local.postman_environment.json) (10 biến) |
| 3 | **Runtime Variables (`pm.environment`, `pm.variables`)** | Truyền dữ liệu động giữa các request và giải mã ID bản ghi vừa seed từ SQLite (`userIdsJson`, `userRolesJson`, `couponIdsJson`); lưu kết quả chéo để so sánh (như `tc03_error_message` chống User Enumeration ở `FR02-TC29`, `tc28_token`, `tc40_*_token`, `requestBody`, `lastTcId`). | Dùng trong Pre-request & Test Scripts của cả 3 collections (`FR-02`, `FR-09`, `FR-17`). |
| 4 | **Collection-level Pre-request Scripts & `CryptoJS`** | Tự động gắn các header Anti-AI-Cheat và truy vết (`X-Student-Id: 23120352`, `X-Request-Id`, `X-Request-Timestamp`) và ký `X-Request-Signature` bằng `CryptoJS.HmacSHA256` + `CryptoJS.enc.Hex` cho **100% requests**. | Script cấp Collection (`event: ["prerequest"]`) ở cả 3 collections; xác thực 49/49 (`FR-02`), 93/93 (`FR-09`), 141/141 (`FR-17`). |
| 5 | **Request-level Pre-request Scripts (Dynamic JWT & Payload)** | Sinh JWT động theo `auth.mode` (hợp lệ HS256, sai chữ ký, hết hạn, `alg: none`, `role='user'`, Orphan/Stale Admin), giải mã placeholder `$COUPON_ID:` và dựng payload động trước khi gửi request. | Per-request `prerequest` scripts trong `FR-02`, `FR-09`, `FR-17` (tổng 90 + 178 + 282 = **550 lần thực thi** Pre-request Script không lỗi). |
| 6 | **Post-response Test Scripts (`pm.test`, `pm.expect`, `pm.response`)** | Viết assertion theo chuẩn ChaiJS BDD kiểm tra HTTP status, header bảo mật/định dạng (`Content-Type`, `Cache-Control`, `X-Content-Type-Options`), nội dung JSON, công thức giảm giá, và phát hiện rò rỉ dữ liệu nhạy cảm (`password`, `reset_token`, HTML stack trace). | Tổng **827 assertions**: `93` (`FR-02`), `326` (`FR-09`), `408` (`FR-17`). |
| 7 | **JSON Schema Validation (`Ajv` Draft-07)** | Sử dụng thư viện `Ajv` tích hợp sẵn trong Postman Sandbox để kiểm tra cấu trúc response JSON (kiểu dữ liệu, trường bắt buộc, `additionalProperties`) cho các trạng thái `200`, `400`, `401`, `403`, `404`. | Các test cases nhóm Schema Validation (`TC31`–`TC35` ở `FR-02`, `FR-09`, `FR-17`). |
| 8 | **Programmatic Requests (`pm.sendRequest`)** | Gửi HTTP request phụ từ bên trong script để kiểm thử liên endpoint (`FR02-TC28b` gọi `GET /api/orders/my-orders` xác thực JWT) và mô phỏng gửi đồng thời nhiều request cho kịch bản **Race Condition / TOCTOU** (`FR02-TC38`, `FR09-AC-TC39`, `FR09-CU-TC36`). | Phát hiện trực tiếp lỗi Race Condition `C5` (`BUG-FR09-10`: 5/5 request song song đều trả `200`). |
| 9 | **Authorization & Raw/Protocol Body Testing** | Khai báo `auth.type: "bearer"` kết hợp ghi đè header `Authorization` thủ công (`Basic <jwt>`, raw token, `Bearer ` rỗng); gửi `raw` JSON hợp lệ, Malformed JSON và `Content-Type: text/plain` để kiểm tra middleware Express. | Phát hiện `BUG-FR02-06`, `BUG-FR09-08`, `BUG-FR17-02`, `BUG-FR17-08`. |
| 10 | **Collection Runner (GUI) & Postman Console** | Chạy toàn bộ collection trên Postman Desktop GUI, xuất file kết quả Runner JSON và dùng Postman Console (`console.log` / Network inspector) kiểm chứng header `X-Student-Id: 23120352`. | [`FR-02- Login and account lockout.postman_test_run.json`](tests/fr02/postman/FR-02-%20Login%20and%20account%20lockout.postman_test_run.json)<br>Ảnh GUI: [`evidences/fr02-result-postman.png`](evidences/fr02-result-postman.png), [`evidences/fr09-result-postman.png`](evidences/fr09-result-postman.png), [`evidences/fr17-result-postman.png`](evidences/fr17-result-postman.png), [`evidences/console-x-student-id.png`](evidences/console-x-student-id.png) |
| 11 | **Newman CLI & Reporters (`cli`, `json`, `htmlextra`)** | Tự động hóa chạy headless toàn bộ 3 collections trên `http://localhost:3000` qua `newman` (`v6.2.3`) kết hợp `*-db-manager.js` (`seed` → `newman` → `verify` → `cleanup`), xuất raw JSON (`--reporter-json-export`) và HTML Dashboard (`--reporter-htmlextra-export`). | [`run-fr02-newman.js`](tests/fr02/run-fr02-newman.js), [`run-fr09-newman.js`](tests/fr09/run-fr09-newman.js), [`run-fr17-newman.js`](tests/fr17/run-fr17-newman.js)<br>Kết quả JSON & HTML: `tests/{fr02,fr09,fr17}/results/*-newman-{raw.json,report.html}` |

> **Ghi chú phạm vi:** Dự án không sử dụng *Postman Monitors*, *Mock Servers* hay *CSV/JSON Iteration Data Files* (`--iteration-data`) vì SUT được chạy và kiểm chứng trực tiếp trên backend thật (`http://localhost:3000`) kết hợp SQLite DB manager (`*-db-manager.js`) để đảm bảo tính cô lập dữ liệu và hậu kiểm tầng CSDL cho từng test case.

### 6.3 Bằng chứng Anti-AI-Cheat (ID 16)

- **Header `X-Student-Id: 23120352` (Postman Console từ Pre-request Script):** [`evidences/console-x-student-id.png`](evidences/console-x-student-id.png)

![Postman Console — Header X-Student-Id: 23120352](evidences/console-x-student-id.png)

- **Newman HTML Reports (`htmlextra` — chạy thực tế trên `http://localhost:3000`, chứa đầy đủ header `X-Student-Id: 23120352`):**
  - `FR-02`: [`tests/fr02/results/fr02-newman-report.html`](tests/fr02/results/fr02-newman-report.html) (`49` requests, `84/93` assertions PASS)
  - `FR-09`: [`tests/fr09/results/fr09-newman-report.html`](tests/fr09/results/fr09-newman-report.html) (`93` requests, `237/326` assertions PASS)
  - `FR-17`: [`tests/fr17/results/fr17-newman-report.html`](tests/fr17/results/fr17-newman-report.html) (`141` requests, `290/408` assertions PASS)
- **Newman Run Output (chạy thực tế trên `localhost` / `127.0.0.1`):**
  - Lệnh thực thi & thông tin host deployment: [`evidences/newman-cmd-&-host-info.png`](evidences/newman-cmd-&-host-info.png)
  - Kết quả thực thi Newman (FR-02, FR-09, FR-17): [`evidences/newman-run-output-1.png`](evidences/newman-run-output-1.png), [`evidences/newman-run-output-2.png`](evidences/newman-run-output-2.png), [`evidences/newman-run-output-3.png`](evidences/newman-run-output-3.png)

![Newman Command & Host Info](evidences/newman-cmd-&-host-info.png)
![Newman Run Output 1](evidences/newman-run-output-1.png)
![Newman Run Output 2](evidences/newman-run-output-2.png)
![Newman Run Output 3](evidences/newman-run-output-3.png)

---

## 7. Báo cáo lỗi — Bug Report & GitHub Issues (ID 15)

Hồ sơ chi tiết từng bug (bước tái hiện, Expected vs Actual, root cause trong mã nguồn SUT và đề xuất sửa lỗi) được lưu tại thư mục [`issues/`](issues/) và đã được tạo đầy đủ **26 GitHub Issues (`#1`–`#26`)** tại [`https://github.com/quocthaiLN/software-testing-hw06/issues`](https://github.com/quocthaiLN/software-testing-hw06/issues) bằng `gh` CLI (`v2.46.0`).

### 7.1 Các lỗi phát hiện trên API 1 — `FR-02: Login and account lockout` (6 Bugs)

Chi tiết đầy đủ xem tại [`issues/fr02-bugs.md`](issues/fr02-bugs.md). Trong tổng số **12/40 test cases FAIL** của `FR-02`, toàn bộ đều là **lỗi thực tế của SUT** được gom thành **6 bug độc lập** (4 bug từ bộ AI-generated/audited và **2 bug chỉ phát hiện nhờ bộ Student-Extended mà AI bỏ sót**):

| Bug ID | Mô tả lỗi | Mức độ | Đặc tả vi phạm | Nguồn phát hiện | Test Cases FAIL | Root Cause (`eshop-sut/backend/server.js`) | GitHub Issue |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **`BUG-FR02-01`** | Rò rỉ `user.password` (plaintext) & `user.reset_token` trong response `200 OK`; DB lưu mật khẩu plaintext (`test@eshop.com`) | **Critical** | `SEC-01`, `api_specification.md §1.2` | AI + Audit | `TC22`, `TC23`, `TC31` | Dòng 35, 52 (`SELECT *` trả thẳng `user`), dòng 23–24, 46 (lưu/so sánh plaintext) | [#1](https://github.com/quocthaiLN/software-testing-hw06/issues/1) |
| **`BUG-FR02-02`** | Bộ đếm `login_attempts` tăng `+2` thay vì `+1` mỗi lần sai, khóa tài khoản sớm ngay từ lần sai thứ 2 | **High** | `FR-02` | AI + Audit | `TC09`, `TC13`, `TC14`, `TC15`, `TC26` | Dòng 54 (`user.login_attempts + 2`) | [#2](https://github.com/quocthaiLN/software-testing-hw06/issues/2) |
| **`BUG-FR02-03`** | Thời gian khóa tài khoản là `180s` thay vì `30s` và không reset chu kỳ bộ đếm khi thử sai sau khi hết hạn khóa | **High** | `FR-02` | AI | `TC15`, `TC21` | Dòng 57 (`Date.now() + 180000`) & thiếu reset khi `locked_until` đã quá hạn | [#3](https://github.com/quocthaiLN/software-testing-hw06/issues/3) |
| **`BUG-FR02-04`** | JWT Token cấp từ `POST /api/login` thiếu claim thời hạn hết hạn (`exp`) | **High** | `SEC-02`, `FR-02` | AI + Audit | `TC28` | Dòng 51 (`jwt.sign` không truyền `expiresIn`) | [#4](https://github.com/quocthaiLN/software-testing-hw06/issues/4) |
| **`BUG-FR02-05`** | Không chuẩn hóa email (`LOWER(TRIM(email))`) khiến tài khoản đang bị khóa trả `401` thay vì `403` với email chữ hoa/khoảng trắng | **Medium** | `FR-02` | **Student-Extended** | `TC36` | Dòng 35 (`WHERE email = ?` phân biệt hoa/thường & khoảng trắng) | [#5](https://github.com/quocthaiLN/software-testing-hw06/issues/5) |
| **`BUG-FR02-06`** | Gửi Malformed JSON hoặc `Content-Type: text/plain` trả `400`/`500` kèm `text/html` Express Stack Trace | **Medium** | `SEC-05` | **Student-Extended** | `TC39` (`TC39a`, `TC39b`) | Dòng 12 (thiếu JSON error middleware), dòng 33 (destructuring `req.body` khi `undefined`) | [#6](https://github.com/quocthaiLN/software-testing-hw06/issues/6) |

### 7.2 Các lỗi phát hiện trên API 2 — `FR-09: Discount coupons` (11 Bugs)

Chi tiết đầy đủ xem tại [`issues/fr09-bugs.md`](issues/fr09-bugs.md). Toàn bộ **35/80 test cases FAIL** (`16/40` ở `POST /api/apply-coupon` và `19/40` ở `POST /api/coupon-usage`) đều là **lỗi thực tế của SUT**, được gom thành **11 bug độc lập** (4 bug từ bộ AI+Audit, 3 bug được **Student-Extended** mở rộng phát hiện thêm biến thể nghiêm trọng như biên `0=0`, ép kiểu ngầm và Race Condition TOCTOU, và **4 bug chỉ phát hiện nhờ bộ Student-Extended mà AI ban đầu bỏ sót**):

| Bug ID | Mô tả lỗi | Endpoint | Mức độ | Đặc tả vi phạm | Nguồn phát hiện | Test Cases FAIL (35 TCs) | Root Cause (`eshop-sut/backend/server.js`) | GitHub Issue |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **`BUG-FR09-01`** | Sai công thức giảm giá `percent` (`total * (1 - discount_value)` thay vì `total * discount_value / 100`), sinh `discount_amount` âm & phóng đại `final_amount` | `apply-coupon` | **Critical** | `FR-09`, `api_spec §5.1` | AI + Audit | `AC-TC01`, `TC09`, `TC10`, `TC12`, `TC31` (5) | Dòng 399–401, 419–421 (`Math.floor(total_amount * (1 - coupon.discount_value))`) | [#7](https://github.com/quocthaiLN/software-testing-hw06/issues/7) |
| **`BUG-FR09-02`** | Sai toán tử điều kiện `C3` (`>` thay vì `>=`), từ chối đơn hàng đúng bằng ngưỡng (`300,000 = 300,000` và `0 = 0`) | `apply-coupon` | **High** | `FR-09 (C3)` | AI + **Student-Extended** | `AC-TC08`, `AC-TC37` (`TC37b`) (2) | Dòng 379 (`total_amount > coupon.min_order_amount`) | [#8](https://github.com/quocthaiLN/software-testing-hw06/issues/8) |
| **`BUG-FR09-03`** | Cho phép `final_amount` âm (`-50,000 ₫`) khi mã `fixed` có `discount_value > total_amount` | `apply-coupon` | **High** | `FR-09`, `api_spec §5.1` | AI + Audit | `AC-TC13` (1) | Dòng 403–406, 423–425 (không chặn sàn `Math.max(0, ...)`) | [#9](https://github.com/quocthaiLN/software-testing-hw06/issues/9) |
| **`BUG-FR09-04`** | Thiếu middleware `authenticateToken`, chấp nhận gọi `POST /api/apply-coupon` không có JWT / JWT sai chữ ký / JWT hết hạn | `apply-coupon` | **Critical** | `FR-09 (C4)`, `SEC-02` | AI + Audit | `AC-TC23`, `TC24`, `TC25` (3) | Dòng 363 (thiếu `authenticateToken`) | [#10](https://github.com/quocthaiLN/software-testing-hw06/issues/10) |
| **`BUG-FR09-05`** | Lỗ hổng IDOR & Bypass `C5`: tin cậy `req.body.user_id` thay vì `req.user.id` và bỏ qua kiểm tra `C5` khi bỏ trống `user_id` | `apply-coupon` | **Critical** | `FR-09 (C4, C5)`, `SEC-02` | AI + Audit | `AC-TC26`, `TC27` (2) | Dòng 364, 386–433 (đọc `req.body.user_id`, nhánh `else` bỏ qua đếm `coupon_usage`) | [#11](https://github.com/quocthaiLN/software-testing-hw06/issues/11) |
| **`BUG-FR09-06`** | Không chuẩn hóa `code` (chữ hoa/thường & khoảng trắng đầu/cuối) khiến `" fr09_ac_tc36 "` trả `404` | `apply-coupon` | **Low** | `FR-09 (C1)` | **Student-Extended** | `AC-TC36` (1) | Dòng 370 (`WHERE code = ?` không `UPPER(TRIM(...))`) | [#12](https://github.com/quocthaiLN/software-testing-hw06/issues/12) |
| **`BUG-FR09-07`** | Sai thứ tự ưu tiên lỗi đa điều kiện (`C2` Hết hạn + `C3` Chưa đủ ngưỡng): kiểm tra `C3` trước `C2` | `apply-coupon` | **Medium** | `FR-09 (C2, C3)` | **Student-Extended** | `AC-TC38` (1) | Dòng 379–384 (`if (total_amount > min_order_amount)` bọc ngoài `expiry < now`) | [#13](https://github.com/quocthaiLN/software-testing-hw06/issues/13) |
| **`BUG-FR09-08`** | Malformed JSON, `Content-Type: text/plain` hoặc body rỗng gây crash `500` và lộ `text/html` Express Stack Trace | Cả 2 API | **Medium** | `SEC-01`, REST Protocol | **Student-Extended** | `AC-TC40`, `CU-TC39` (2) | Dòng 12 (thiếu JSON error middleware), dòng 364 & 445 (destructuring `req.body` khi `undefined`) | [#14](https://github.com/quocthaiLN/software-testing-hw06/issues/14) |
| **`BUG-FR09-09`** | `POST /api/coupon-usage` không validate `coupon_id` (không tồn tại, inactive, hết hạn, `0/-1/1.5`, `null`, SQLi, XSS, object, ép kiểu ngầm `true`/`[1]`/`"1"`), chèn dòng rác vào DB | `coupon-usage` | **Critical** | `FR-09 (C1, C2)`, `SEC-04/05` | AI + **Student-Extended** | `CU-TC04`–`TC12`, `TC28`, `TC29`, `TC34`, `TC37` (13) | Dòng 444–454 (`INSERT` thẳng không validate kiểu/tồn tại/trạng thái; tắt `foreign_keys`) | [#15](https://github.com/quocthaiLN/software-testing-hw06/issues/15) |
| **`BUG-FR09-10`** | `POST /api/coupon-usage` không kiểm soát giới hạn `max_uses_per_user` (`C5`) cả tuần tự lẫn đồng thời (Race Condition TOCTOU 5/5 requests song song trả `200`, DB ghi 5 dòng) | `coupon-usage` | **Critical** | `FR-09 (C5)` | AI + **Student-Extended** | `CU-TC14`, `TC17`, `TC19`, `TC36` (4) | Dòng 444–454 (không đếm `usage_count`, không có transaction khóa ghi nguyên tử) | [#16](https://github.com/quocthaiLN/software-testing-hw06/issues/16) |
| **`BUG-FR09-11`** | `POST /api/coupon-usage` chấp nhận Orphaned JWT (user không tồn tại `id=999999`) và chèn bản ghi mồ côi vào DB | `coupon-usage` | **High** | `FR-09 (C4)`, `SEC-02` | **Student-Extended** | `CU-TC38` (1) | Dòng 100–110 (`authenticateToken` không kiểm tra user tồn tại trong DB; tắt `foreign_keys`) | [#17](https://github.com/quocthaiLN/software-testing-hw06/issues/17) |

### 7.3 Các lỗi phát hiện trên API 3 — `FR-17: Coupon management (CRUD)` (9 Bugs)

Chi tiết đầy đủ xem tại [`issues/fr17-bugs.md`](issues/fr17-bugs.md). Toàn bộ **45/120 test cases FAIL** (`4/40` ở `GET /api/coupons`, `25/40` ở `POST /api/admin/coupons` và `16/40` ở `DELETE /api/admin/coupons/:id`) đều là **lỗi thực tế của SUT**, được gom thành **9 bug độc lập** (1 bug từ bộ AI+Audit, 3 bug được **Student-Extended** mở rộng phát hiện thêm các biến thể nghiêm trọng như `max_uses_per_user = -1`/10k-char/bypass `UNIQUE`/Double-DELETE thực tế/`INT64_MAX+1`, và **5 bug chỉ phát hiện nhờ bộ Student-Extended mà AI ban đầu bỏ sót hoàn toàn**):

| Bug ID | Mô tả lỗi | Endpoint | Mức độ | Đặc tả vi phạm | Nguồn phát hiện | Test Cases FAIL (45 TCs) | Root Cause (`eshop-sut/backend/server.js` & `database.js`) | GitHub Issue |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **`BUG-FR17-01`** | Leo thang đặc quyền (`Privilege Escalation`): cả 3 API không kiểm tra `req.user.role === 'admin'`, cho phép user thường đọc, tạo và xóa coupon | Cả 3 API (`GET`, `POST`, `DELETE`) | **Critical** | `FR-12`, `FR-17`, `SEC-03` | AI + Audit | `GET-TC27`, `POST-TC26`, `DEL-TC27` (3) | `server.js:356, 457, 483` (chỉ gắn `authenticateToken`, thiếu middleware `requireAdmin`) | [#18](https://github.com/quocthaiLN/software-testing-hw06/issues/18) |
| **`BUG-FR17-02`** | Bỏ qua kiểm tra Auth Scheme (`split(" ")[1]`), chấp nhận `Authorization: Basic <valid_jwt>` để đọc/xóa coupon | `GET`, `DELETE` | **High** | `SEC-02`, RFC 6750 | **Student-Extended** | `GET-TC36` (`36a`), `DEL-TC40` (`40c`) (2) | `server.js:101–103` (không kiểm tra tiền tố `Bearer `) | [#19](https://github.com/quocthaiLN/software-testing-hw06/issues/19) |
| **`BUG-FR17-03`** | Chấp nhận Stale / Orphaned Admin JWT (Admin đã bị xóa khỏi DB hoặc hạ quyền xuống `user`) để đọc danh sách và xóa coupon | `GET`, `DELETE` | **High** | `FR-12`, `SEC-02`, `SEC-03` | **Student-Extended** | `GET-TC37` (`37a/b`), `DEL-TC40` (`40b`) (2) | `server.js:105–109` (`authenticateToken` không truy vấn đối chiếu user/role hiện hành trong DB) | [#20](https://github.com/quocthaiLN/software-testing-hw06/issues/20) |
| **`BUG-FR17-04`** | `POST /api/admin/coupons` hoàn toàn thiếu validation đầu vào, BVA, type safety và mắc bẫy `max_uses_per_user \|\| 1` (ghi dữ liệu rác, `NULL`, `-1`, `1.5`, `"   "`, 10k ký tự, `"PERCENT"`, `<script>` vào SQLite với `200 OK`) | `POST` | **Critical** | `FR-17`, `api_spec §6.4`, `SEC-04` | AI + **Student-Extended** | `POST-TC03`, `TC04`, `TC06`–`TC09`, `TC12`, `TC14`–`TC16`, `TC22`, `TC28`, `TC34`–`TC39` (`TC38a`) (18) | `server.js:458–480` (thiếu validation, `max_uses_per_user \|\| 1`), `database.js:29–38` (thiếu `NOT NULL`/`CHECK`) | [#21](https://github.com/quocthaiLN/software-testing-hw06/issues/21) |
| **`BUG-FR17-05`** | Trùng `code` trả `500 Internal Server Error` rò rỉ `SQLITE_CONSTRAINT` (`SEC-01`) và thiếu chuẩn hóa trim/case-insensitive (lọt `"fr17_..."`, `" FR17_... "`) | `POST` | **High** | `FR-17`, `api_spec §6.4`, `SEC-01` | AI + **Student-Extended** | `POST-TC19`, `TC20`, `TC21`, `TC30`, `TC32`, `POST-TC38` (`38b/c`) (6) | `server.js:469, 477` (trả thẳng `err.message` mã `500`, không `trim().toUpperCase()`), `database.js:31` (`UNIQUE` phân biệt hoa/thường) | [#22](https://github.com/quocthaiLN/software-testing-hw06/issues/22) |
| **`BUG-FR17-06`** | `DELETE /api/admin/coupons/:id` bỏ qua `this.changes === 0` và thiếu kiểm tra `:id`: trả `200 OK` cho ID không tồn tại, Double-DELETE, `0`/`-1`/`abc`/`1.5`/`INT64_MAX+1`/`1e2`/`NaN`/`Infinity`, mã `code`, SQLi & XSS | `DELETE` | **High** | `FR-17`, `api_spec §6.4`, `SEC-04/05` | AI + **Student-Extended** | `DEL-TC06`–`TC11`, `TC20`, `TC28`, `TC29`, `TC32`, `TC37`, `TC38` (`38a–d`), `TC39` (13) | `server.js:483–488` (không validate `:id` là số nguyên dương, không kiểm tra `this.changes === 0`) | [#23](https://github.com/quocthaiLN/software-testing-hw06/issues/23) |
| **`BUG-FR17-07`** | Xóa coupon đã được sử dụng để lại bản ghi mồ côi (`Orphaned Records`) trong bảng `coupon_usage` (`usageCountByUser: expected=0, actual=2`) | `DELETE` | **High** | `FR-17`, DB Integrity | **Student-Extended** | `DEL-TC36` (1 — API PASS, DB FAIL) | `database.js:5–11, 41–46` (tắt `foreign_keys`, thiếu `ON DELETE CASCADE`), `server.js:484` (không dọn `coupon_usage`) | [#24](https://github.com/quocthaiLN/software-testing-hw06/issues/24) |
| **`BUG-FR17-08`** | Malformed JSON hoặc `Content-Type: text/plain` trên `POST /api/admin/coupons` trả `400`/`500` kèm Express `text/html` Stack Trace rò rỉ đường dẫn hệ thống | `POST` | **Medium** | `SEC-01`, REST Protocol | **Student-Extended** | `POST-TC40` (`40a`, `40b`) (1) | `server.js:12` (thiếu JSON error middleware), `server.js:458–465` (destructuring `req.body` khi `undefined`) | [#25](https://github.com/quocthaiLN/software-testing-hw06/issues/25) |
| **`BUG-FR17-09`** | Thiếu Security/Cache Headers (`Cache-Control: no-store`, `X-Content-Type-Options: nosniff`) và trả Express HTML `404` khi gọi `PUT /api/coupons` hoặc thiếu `:id` (`DELETE /api/admin/coupons/`) | `GET`, `DELETE` | **Low** | `SEC-01`, `SEC-07`, REST Protocol | **Student-Extended** | `GET-TC40` (`40a/b`), `DEL-TC40` (`40a`) (2) | `server.js` (thiếu middleware security/cache headers và catch-all JSON 404/405 handler) | [#26](https://github.com/quocthaiLN/software-testing-hw06/issues/26) |

> **Tổng kết lỗi phát hiện trên cả 3 API (`FR-02`, `FR-09`, `FR-17`):** Tổng cộng **26 bugs thực tế độc lập** (bao phủ 100% **92/240 test cases FAIL**: `12/40` ở `FR-02`, `35/80` ở `FR-09`, `45/120` ở `FR-17`), trong đó **11/26 bugs (42.3%)** chỉ được phát hiện nhờ bộ **Student-Extended** mà AI ban đầu bỏ sót hoàn toàn (`2` ở `FR-02`, `4` ở `FR-09`, `5` ở `FR-17`) và **6/26 bugs** được Student-Extended mở rộng phát hiện thêm các biến thể nghiêm trọng.

### 7.4 Bằng chứng GitHub Issues (26 Issues: `#1`–`#26`)

Toàn bộ 26 lỗi đã được tạo tự động lên GitHub Issues của repository [`quocthaiLN/software-testing-hw06`](https://github.com/quocthaiLN/software-testing-hw06/issues) qua `gh issue create` (`#1`–`#6` cho `FR-02`, `#7`–`#17` cho `FR-09`, `#18`–`#26` cho `FR-17`), với nội dung đầy đủ từng bug report (Severity, Violated Spec, Detected By, Steps to Reproduce, Expected vs Actual, Root Cause và Suggested Fix):

- **Ảnh chụp danh sách tổng quan GitHub Issues:** [`evidences/github-issue-overview.png`](evidences/github-issue-overview.png)
- **Ảnh chụp chi tiết mẫu một GitHub Issue (`#18` — `BUG-FR17-01`):** [`evidences/github-issue-BUG-FR17-01.png`](evidences/github-issue-BUG-FR17-01.png)

![GitHub Issues Overview (26 Issues: #1–#26)](evidences/github-issue-overview.png)
![GitHub Issue Detail — #18 BUG-FR17-01](evidences/github-issue-BUG-FR17-01.png)

---

## 8. Tích hợp CI/CD — GitHub Actions & Newman (ID 18)

### 8.1 Kiến trúc & Cấu hình Pipeline (`.github/workflows/api-test.yaml`)

Pipeline CI/CD được cấu hình tại [`.github/workflows/api-test.yaml`](.github/workflows/api-test.yaml) (workflow **`EShop API Tests (Newman CI/CD)`**) kết hợp **Git Submodule** trỏ trực tiếp tới mã nguồn SUT gốc [`https://github.com/ttbhanh/eshop-sut.git`](https://github.com/ttbhanh/eshop-sut) (khai báo trong [`.gitmodules`](.gitmodules) tại đường dẫn `eshop-sut/`, commit `85af3ba`).

- **Trigger:** Tự động kích hoạt trên mọi sự kiện `push` và `pull_request` tới nhánh `main`, đồng thời hỗ trợ chạy thủ công qua `workflow_dispatch`.
- **Chiến lược bộ kiểm thử CI Regression Gate ([`tests/ci/EShop-CI-Regression.postman_collection.json`](tests/ci/EShop-CI-Regression.postman_collection.json)):**
  - Vì bản gốc `eshop-sut` còn tồn tại 26 lỗi đã được báo cáo ở GitHub Issues (`#1`–`#26`), bộ CI Regression Gate được trích xuất tự động từ chính 3 Postman Collections (`FR-02`, `FR-09`, `FR-17`) qua [`tests/ci/build-ci-suite.js`](tests/ci/build-ci-suite.js), bao phủ đầy đủ cả **3 API / 6 endpoints** (30 test cases cơ sở: 10 `FR-02` + 10 `FR-09` + 10 `FR-17`, 84 assertions, 100% gắn header `X-Student-Id: 23120352` và ký HMAC-SHA256 qua Collection Pre-request Script).
  - Các script quản lý CSDL SQLite (`tests/{fr02,fr09,fr17}/*-db-manager.js`) được điều phối bởi [`tests/ci/prepare-ci-env.js`](tests/ci/prepare-ci-env.js) để nạp dữ liệu cô lập trước khi chạy Newman, hợp nhất biến môi trường (`userIdsJson`, `userRolesJson`, `couponIdsJson`, `jwtSecret`) và dọn sạch CSDL sau khi chạy xong.
- **Các bước thực thi trong job `api-tests` (`ubuntu-latest`):**
  1. **Checkout kèm Submodule:** `actions/checkout@v4` với `submodules: true` tải đầy đủ mã nguồn `eshop-sut`.
  2. **Thiết lập môi trường:** `actions/setup-node@v4` (`Node.js 20`), cài đặt phụ thuộc backend (`npm ci` trong `eshop-sut/backend`) và cài toàn cục `newman` + `newman-reporter-htmlextra`.
  3. **Khởi chạy SUT Backend & Health Check:** Chạy nền `node server.js` trên cổng `3000`, chờ tối đa 30 giây tới khi `GET http://localhost:3000/api/products` phản hồi thành công.
  4. **Seed CSDL & Tạo CI Environment:** Chạy `node tests/ci/prepare-ci-env.js seed` để nạp dữ liệu cô lập vào `eshop-sut/backend/database.sqlite` và sinh file `tests/ci/EShop-CI.postman_environment.json`.
  5. **Thực thi Newman CLI:** Chạy `newman run tests/ci/EShop-CI-Regression.postman_collection.json -e tests/ci/EShop-CI.postman_environment.json --reporters cli,json,htmlextra`, xuất báo cáo JSON và HTML dashboard.
  6. **Dọn dẹp & Lưu trữ Artifacts (`if: always()`):** Dọn dữ liệu kiểm thử khỏi SQLite, dừng tiến trình backend và tải lên artifact `newman-api-test-reports` (`ci-newman-report.json`, `ci-newman-report.html`) qua `actions/upload-artifact@v4`.

### 8.2 Tổng hợp 2 Sample Commits & Kết quả thực thi trên GitHub Actions

| Mẫu | Mô tả | Commit Link | GitHub Actions Run Link | Trạng thái | Thời lượng | Kết quả Newman |
| --- | --- | --- | --- | :---: | :---: | --- |
| **Sample Commit 1 (All Passing)** | Thêm `eshop-sut` submodule, workflow `.github/workflows/api-test.yaml` và bộ 30-TC CI Regression (`FR-02`, `FR-09`, `FR-17`) | [`d988511`](https://github.com/quocthaiLN/software-testing-hw06/commit/d988511) | [Run #1 (`48219063107`)](https://github.com/quocthaiLN/software-testing-hw06/actions/runs/48219063107) | **SUCCESS** | `31s` (Newman `735ms`) | **30/30 TCs PASS** (`84/84` assertions PASS, `0` failed, exit code `0`) |
| **Sample Commit 2 (One TC Failing)** | Kích hoạt thêm đúng 1 test case bảo mật thực tế `FR17-GET-TC27` (`BUG-FR17-01` / Issue [`#18`](https://github.com/quocthaiLN/software-testing-hw06/issues/18): user thường gọi `GET /api/coupons`) | [`5f111f8`](https://github.com/quocthaiLN/software-testing-hw06/commit/5f111f8) | [Run #2 (`48219159832`)](https://github.com/quocthaiLN/software-testing-hw06/actions/runs/48219159832) | **FAILURE** | `29s` (Newman `1485ms`) | **30/31 TCs PASS, 1 TC FAIL** (`85/87` assertions PASS; `2` assertions FAIL thuộc duy nhất `FR17-GET-TC27`, exit code `1`) |

- **Phân tích Run #1 (All API Test Cases Passing — `d988511`):** Toàn bộ **30/30 requests** trải đều trên 3 API (`FR-02`, `FR-09`, `FR-17`) hoàn tất trong `735ms` với **84/84 assertions đạt (0 lỗi)**, **60/60 Pre-request Scripts** gắn đầy đủ `X-Student-Id: 23120352`, pipeline trả trạng thái xanh (`Success`) và xuất artifact `newman-api-test-reports`.
- **Phân tích Run #2 (One Test Case Failing — `5f111f8`):** Khi bổ sung test case `FR17-GET-TC27` kiểm tra phân quyền Admin (`SEC-03` — yêu cầu trả `403 Forbidden` khi `role = 'user'` gọi `GET /api/coupons`), SUT thực tế trả `200 OK` kèm toàn bộ danh sách coupon (lỗi [`BUG-FR17-01` / Issue #18](https://github.com/quocthaiLN/software-testing-hw06/issues/18)). Newman ghi nhận chính xác **1 test case thất bại** (`FR17-GET-TC27` với 2 assertions lỗi: kỳ vọng `403` nhận `200` và kỳ vọng JSON object chứa `error` nhưng nhận mảng coupon), thoát với `exit code 1`, khiến bước `Run Newman API test suite` chuyển đỏ (`Failure`) trong khi các bước `Cleanup` và `Upload Newman test reports` vẫn thực thi nhờ `if: always()`.

### 8.3 Bằng chứng ảnh chụp GitHub Actions & Newman HTML Dashboard

- **Tổng quan danh sách Workflow Runs (Run #1 Pass & Run #2 Fail):** [`evidences/cicd-actions-overview.png`](evidences/cicd-actions-overview.png)
- **Sample Commit 1 — GitHub Actions Run #1 (`Success`):** [`evidences/cicd-run1-pass.png`](evidences/cicd-run1-pass.png) · **Newman HTML Dashboard (`30/30 PASS, 0 Failed`):** [`evidences/cicd-run1-newman-html.png`](evidences/cicd-run1-newman-html.png)
- **Sample Commit 2 — GitHub Actions Run #2 (`Failure`):** [`evidences/cicd-run2-fail.png`](evidences/cicd-run2-fail.png) · **Newman HTML Dashboard (`31 Requests, 1 TC / 2 Assertions Failed`):** [`evidences/cicd-run2-newman-html.png`](evidences/cicd-run2-newman-html.png)

![GitHub Actions Overview — Run #1 Pass & Run #2 Fail](evidences/cicd-actions-overview.png)
![Sample Commit 1 — GitHub Actions Run #1 Success (d988511)](evidences/cicd-run1-pass.png)
![Sample Commit 1 — Newman HTML Dashboard (30 Requests, 84 Assertions, 0 Failed)](evidences/cicd-run1-newman-html.png)
![Sample Commit 2 — GitHub Actions Run #2 Failure (5f111f8)](evidences/cicd-run2-fail.png)
![Sample Commit 2 — Newman HTML Dashboard (31 Requests, 1 TC / 2 Assertions Failed)](evidences/cicd-run2-newman-html.png)

---

## 9. Thiết kế AI-driven API Test Generator & Agent Skill (ID 20, 21)

### 9.1 Sơ đồ kiến trúc tự vẽ (ID 20)

Sơ đồ kiến trúc bộ sinh kiểm thử API tự động dùng AI (do sinh viên tự thiết kế và tự vẽ, tuân thủ quy định Anti-AI-Cheat §11) được lưu tại [`evidences/AI-driven API Test Generator.png`](evidences/AI-driven%20API%20Test%20Generator.png):

![AI-driven API Test Generator Architecture (Self-Drawn)](evidences/AI-driven%20API%20Test%20Generator.png)

Kiến trúc vận hành theo **quy trình 5 giai đoạn có con người trong vòng lặp (Human-in-the-Loop)**, đúc kết trực tiếp từ thực nghiệm kiểm thử 3 nhóm API (`FR-02`, `FR-09`, `FR-17`) trên EShop SUT:

1. **Giai đoạn 1 — Cung cấp Context cho AI (`Context Ingestion`):** Chỉ định rõ API cần kiểm thử; nạp đầy đủ đặc tả Use Case (luồng chính/phụ, tiền điều kiện, ràng buộc nghiệp vụ) và API Specification (headers, request body, status codes, side effects trên CSDL).
2. **Giai đoạn 2 — Sinh Testcase bằng AI (`4-Dimension AI Generation & Isolated DB Data`):** Dẫn dắt AI áp dụng bài bản 4 nhóm kỹ thuật kiểm thử (*Domain Partitioning & BVA*, *State Transitions*, *Security Testing*, *Schema Validation*) thay vì một prompt chung chung; áp đặt nguyên tắc **Data-Driven cô lập**: mỗi test case tự dựng dữ liệu cần thiết trực tiếp tại CSDL qua script (`seed`/`verify`/`cleanup`), chạy độc lập không phụ thuộc lẫn nhau và không nối chuỗi HTTP request để dựng tiền điều kiện.
3. **Giai đoạn 3 — Review Testcase (`Human Audit & Extension`):** Con người đóng vai trò cổng kiểm soát chất lượng: rà soát 100% test cases AI sinh (`VALID` / `INCOMPLETE` / `INVALID`), sửa các case chưa đạt, đồng thời phản biện điểm mù của AI để bổ sung các edge cases chuyên sâu (như Race Condition TOCTOU, chuẩn hóa đầu vào, lỗi parser tầng HTTP, Stale/Orphan JWT, bản ghi mồ côi trong DB).
4. **Giai đoạn 4 — Tạo Collection & Environment bằng AI (`Artifact Synthesis`):** Chỉ định rõ cấu trúc file đầu ra, cách phân cấp thư mục trong Postman Collection & Environment từ danh sách test cases đã chốt; quy định rõ logic Pre-request Script (tự động gắn `X-Student-Id`, ký HMAC, sinh JWT động, giải mã ID từ DB) và Post-response Test Script (`pm.test`, `pm.expect`, `Ajv` JSON Schema).
5. **Giai đoạn 5 — Chạy Test và Báo cáo (`Execution, Verification & Bug Reporting`):** Tự động thực thi qua Postman Runner hoặc CLI Newman (`cli`, `json`, `htmlextra`), hậu kiểm tầng DB và dọn dẹp dữ liệu; đánh giá kết quả thực tế rồi yêu cầu AI tổng hợp báo cáo (Excel/Markdown) và soạn Bug Report chi tiết.

### 9.2 Pseudocode (ID 20)

Mã giả đầy đủ của bộ sinh kiểm thử được lưu riêng tại **[`ai-api-test-generator-pseudocode.py`](ai-api-test-generator-pseudocode.py)** và tóm lược luồng điều phối chính như sau:

```python
def run_ai_api_test_generator(
    target_endpoint, use_case_doc, api_spec_doc, db_schema_doc, llm_client, reviewer, student_id="23120352"
):
    # Stage 1: Cung cấp Context cho AI (API target, Use Case, Spec: header/body/status/side effects)
    ctx = stage1_build_context(target_endpoint, use_case_doc, api_spec_doc, db_schema_doc, student_id)

    # Stage 2: Sinh Testcase bằng AI theo 4 chiều kỹ thuật + Script dựng dữ liệu cô lập tại DB
    dimensions = ["Domain Partitioning & BVA", "State Transitions", "Security Testing", "Schema Validation"]
    ai_cases = []
    for technique in dimensions:
        prompt = build_structured_prompt(
            context=ctx,
            technique=technique,
            isolation_rule="Each TC seeds its own isolated DB state directly via script, never chains HTTP setup requests, and cleans up after execution.",
            existing_ids=[tc.tc_id for tc in ai_cases],
        )
        ai_cases.extend(llm_client.generate_structured_testcases(prompt))
    verify_global_uniqueness(ai_cases, protected_records=ctx.db_schema["defaults"])
    db_manager_script = llm_client.generate_db_manager(ai_cases, ctx.db_schema, commands=["seed", "verify", "cleanup"])

    # Stage 3: Human Review — Audit VALID/INCOMPLETE/INVALID, sửa lỗi & bổ sung Edge Cases
    approved_cases = []
    for tc in ai_cases:
        verdict, reason, revised_tc = reviewer.audit_against_spec(tc, ctx)
        approved_cases.append(tc if verdict == "VALID" else revised_tc)
    approved_cases.extend(reviewer.design_extended_edge_cases(ctx, approved_cases, min_count=5))

    # Stage 4: Tạo Postman Collection (v2.1.0) & Environment bằng AI (Pre-request + Post-response Scripts)
    bundle = stage4_generate_postman_artifacts(ctx, approved_cases, db_manager_script, llm_client)

    # Stage 5: Chạy Test (Postman/Newman + DB Verify/Cleanup) và tổng hợp Kết quả + Bug Report
    run_shell(bundle.db_manager_script, args=["seed", "--export-env"])
    newman_json, newman_html = run_newman(bundle.collection_json, bundle.environment_json, reporters=["cli", "json", "htmlextra"])
    db_verify_json = run_shell(bundle.db_manager_script, args=["verify", "--json"])
    run_shell(bundle.db_manager_script, args=["cleanup"])

    per_tc_results = aggregate_api_and_db_results(approved_cases, newman_json, db_verify_json)
    bug_reports = llm_client.synthesize_bug_reports(failing_cases=[r for r in per_tc_results if r["overall_status"] == "FAIL"])
    return {"html_report": newman_html, "results": per_tc_results, "bug_reports": bug_reports}
```

### 9.3 Agent Skill tái sử dụng & Video Demo thuyết minh (ID 21 — Khuyến khích)

Thiết kế 5 giai đoạn ở §9.1–§9.2 đã được hiện thực hóa thành **Agent Skill tái sử dụng** hoàn chỉnh tại thư mục **[`skills/api-test-generator/`](skills/README.md)** (kèm symlink `.agents/skills/api-test-generator` để Antigravity tự động nhận diện trong workspace):

- **Định nghĩa Agent Skill:** [`skills/api-test-generator/SKILL.md`](skills/api-test-generator/SKILL.md) (YAML frontmatter `name` + `description`, `Overview`, `When to Use`, bảng tham số cấu hình và quy trình 8 bước có **Human-in-the-Loop Review Gate** bắt buộc, cô lập dữ liệu trực tiếp qua DB không dùng HTTP setup chaining, và xuất báo cáo `.html` Newman qua `htmlextra`).
- **Tài liệu kỹ thuật kiểm thử (`references/`):** [`domain.md`](skills/api-test-generator/references/domain.md), [`bva.md`](skills/api-test-generator/references/bva.md), [`state-transitions.md`](skills/api-test-generator/references/state-transitions.md), [`security.md`](skills/api-test-generator/references/security.md), [`schema.md`](skills/api-test-generator/references/schema.md).
- **Bộ 6 file mẫu tham số hóa (`templates/`):** [`db-manager.template.js`](skills/api-test-generator/templates/db-manager.template.js), [`testdata.template.json`](skills/api-test-generator/templates/testdata.template.json), [`postman-collection.template.json`](skills/api-test-generator/templates/postman-collection.template.json), [`postman-environment.template.json`](skills/api-test-generator/templates/postman-environment.template.json), [`run-newman.template.js`](skills/api-test-generator/templates/run-newman.template.js), [`bug-report.template.md`](skills/api-test-generator/templates/bug-report.template.md).
- **Video thuyết minh & Demo (YouTube):**
  - **Đường dẫn YouTube:** [`https://youtu.be/RktKDIWYzkc`](https://youtu.be/RktKDIWYzkc)
  - **Nội dung đã trình diễn:** Giới thiệu kiến trúc Human-in-the-Loop của `api-test-generator`, chạy thực tế Agent Skill trên API `POST /api/admin/coupons` (đọc đặc tả + backend + UI), dừng tại bước Human Review Gate để audit và bổ sung edge cases, sinh Postman Collection/Environment, chạy Newman trên `localhost:3000` kèm `X-Student-Id: 23120352`, xuất báo cáo `.html` (`htmlextra`), xác nhận DB sạch sau cleanup và tổng hợp Bug Report.

---

## 10. AI Critique (ID 24) & Phụ lục AI Audit Report (ID 23)

### 10.1 AI Critique (200–300 từ)

Bản độc lập được lưu tại [`AI-Critique-Report.md`](AI-Critique-Report.md) và [`AI-Critique-Report.pdf`](AI-Critique-Report.pdf) (**250 từ**, đúng khung quy định 200–300 từ):

> Trong quy trình phát triển và kiểm thử phần mềm, AI là công cụ hỗ trợ hiệu quả cho nhiều tác vụ kỹ thuật như thiết kế test case, sinh seed data, viết script tự động, thực thi lệnh CLI và tổng hợp báo cáo. Tuy nhiên, để khai thác tốt các khả năng này, người sử dụng bắt buộc phải có kiến thức nền tảng và đủ năng lực tự thực hiện công việc một cách thủ công. Trên thực tế, AI không tự đưa ra quyết định cuối cùng mà thường đề xuất nhiều phương án tiếp cận khác nhau. Nếu không nắm vững các khái niệm cốt lõi và practices tiêu chuẩn, người dùng sẽ khó đánh giá tính chính xác, phát hiện sai sót hoặc chọn ra hướng đi phù hợp với nhu cầu của dự án. Bên cạnh đó, do AI là công cụ tổng quát được thiết kế để phục vụ số đông với nhiều bài toán khác nhau, kết quả mặc định thường mang tính chung chung và khó áp dụng trực tiếp. Vì vậy, người dùng cần chỉ định rõ mục tiêu, ngữ cảnh hệ thống và các ràng buộc kỹ thuật cụ thể để AI tạo ra đầu ra bám sát yêu cầu thực tế. Tóm lại, hiệu quả của AI phụ thuộc trực tiếp vào nền tảng kiến thức chuyên môn cũng như khả năng định hướng và kiểm soát đầu vào lẫn đầu ra của chính người sử dụng.

### 10.2 Phụ lục AI Audit Report

Toàn bộ nhật ký tương tác nguyên văn với AI (khai báo công cụ §8–§9, tên công cụ, ngày giờ, prompt nguyên văn không paraphrase và AI output qua toàn bộ các phiên làm việc) được lưu tại **[`AI-Audit-Report.md`](AI-Audit-Report.md)** và **[`AI-Audit-Report.pdf`](AI-Audit-Report.pdf)**.

---

## 11. Tự đánh giá & Kết luận (ID 28)

### 11.1 Bảng tự đánh giá theo Assessment Template (§15)

| No. | Criteria | Grade | Self-Assessed Grade | Minh chứng & Giải trình |
| :---: | :--- | :---: | :---: | :--- |
| **1** | **API 1 — full pipeline (`FR-02`: generate + audit + extend + execute + bugs)** | 30 | **30** | Đủ 4 bước: `35` AI TCs (đủ 4 kỹ thuật) → Audit `100%` (`31 VALID`, `4 INCOMPLETE` đã sửa) → Extend `+5` TCs (`FR02-TC36..40`) → Thực thi Postman + Newman (`49/49` reqs có `X-Student-Id: 23120352`, `84/93` assertions, HTML report + DB verify) → **6 bugs thực tế** (`2` do Student-Extended phát hiện độc lập, GitHub Issues `#1`–`#6`). |
| **2** | **API 2 — full pipeline (`FR-09`: generate + audit + extend + execute + bugs)** | 30 | **30** | Đủ 4 bước cho cả 2 endpoint (`POST /api/apply-coupon` + `POST /api/coupon-usage`): `70` AI TCs → Audit `100%` (`70/70 VALID`) → Extend `+10` TCs → Thực thi Postman + Newman (`93/93` reqs có `X-Student-Id: 23120352`, `237/326` assertions, HTML report + DB verify) → **11 bugs thực tế** (`4` do Student-Extended phát hiện độc lập, GitHub Issues `#7`–`#17`). |
| **3** | **API 3 — full pipeline (`FR-17`: generate + audit + extend + execute + bugs)** | 30 | **30** | Đủ 4 bước cho cả 3 endpoint CRUD (`GET`, `POST`, `DELETE`): `105` AI TCs → Audit `100%` (`105/105 VALID`) → Extend `+15` TCs → Thực thi Postman + Newman (`141/141` reqs có `X-Student-Id: 23120352`, `290/408` assertions, HTML report + DB verify) → **9 bugs thực tế** (`5` do Student-Extended phát hiện độc lập, GitHub Issues `#18`–`#26`). Tích hợp CI/CD GitHub Actions (`api-test.yaml` + submodule `eshop-sut`, 2 sample commits Pass/Fail). |
| **4** | **Agent Skills (AI-driven test generator)** | 10 | **10** | Hoàn tất trọn vẹn cả phần bắt buộc (`ID 20`: sơ đồ tự vẽ [`evidences/AI-driven API Test Generator.png`](evidences/AI-driven%20API%20Test%20Generator.png) + mã giả [`ai-api-test-generator-pseudocode.py`](ai-api-test-generator-pseudocode.py)) và phần khuyến khích (`ID 21`: Agent Skill tái sử dụng [`skills/api-test-generator/SKILL.md`](skills/api-test-generator/SKILL.md) kèm 5 guide + 6 templates và Video Demo thực thi thực tế trên YouTube: [`https://youtu.be/RktKDIWYzkc`](https://youtu.be/RktKDIWYzkc)). |
| | **Total** | **100** | **100** | **Điểm tự đánh giá cuối cùng: `100/100`.** |

### 11.2 Tổng kết & Đối chiếu Danh mục Deliverables (§14)

- **Kết quả tổng thể:** Hoàn tất quy trình kiểm thử API chuẩn mực trên **3 tính năng / 6 endpoints** của EShop SUT với **240 test cases** (`210` AI + `30` Student-Extended), **283/283 requests** gắn `X-Student-Id: 23120352`, **611/827 assertions PASS**, **148/240 PASS (61.7%) / 92/240 FAIL (38.3%)** và phát hiện **26 bugs thực tế** (100% test cases FAIL là lỗi thật của SUT; **11/26 bugs** do sinh viên mở rộng phát hiện độc lập).
- **Danh mục hồ sơ đã hoàn thiện:**
  - Báo cáo chính: [`Main-Report.md`](Main-Report.md) & [`Main-Report.pdf`](Main-Report.pdf)
  - Tổng hợp & Tự đánh giá: [`README.md`](README.md)
  - Bảng Excel Test Cases & Test Summary: [`EShop-API-Test-Cases-and-Summary.xlsx`](EShop-API-Test-Cases-and-Summary.xlsx)
  - Postman Collections & Newman HTML Reports (`htmlextra`): `tests/{fr02,fr09,fr17}/` & `tests/ci/`
  - Hồ sơ 26 Bug Reports & GitHub Issues (`#1`–`#26`): [`issues/`](issues/) & [`evidences/github-issue-*.png`](evidences/github-issue-overview.png)
  - Pipeline CI/CD GitHub Actions (2 sample commits Pass/Fail): [`.github/workflows/api-test.yaml`](.github/workflows/api-test.yaml)
  - Thiết kế AI-driven API Test Generator (`ID 20`): [`evidences/AI-driven API Test Generator.png`](evidences/AI-driven%20API%20Test%20Generator.png) & [`ai-api-test-generator-pseudocode.py`](ai-api-test-generator-pseudocode.py)
  - Agent Skill tái sử dụng & Video Demo YouTube (`ID 21`): [`skills/api-test-generator/SKILL.md`](skills/api-test-generator/SKILL.md), [`skills/README.md`](skills/README.md) & [`https://youtu.be/RktKDIWYzkc`](https://youtu.be/RktKDIWYzkc)
  - AI Audit Report & AI Critique (250 từ): [`AI-Audit-Report.md`](AI-Audit-Report.md) / [`AI-Audit-Report.pdf`](AI-Audit-Report.pdf) & [`AI-Critique-Report.md`](AI-Critique-Report.md) / [`AI-Critique-Report.pdf`](AI-Critique-Report.pdf)
  - Lịch sử Git Commit theo từng bước: [`git-log.txt`](git-log.txt)
