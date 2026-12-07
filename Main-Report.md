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

- **Trạng thái:** *(Chờ bổ sung xác nhận đối chiếu bộ 3 API giữa các thành viên trong nhóm).*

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
*(Chờ thực hiện — đính kèm header `X-Student-Id: 23120352`, kết quả Newman CLI & HTML report.)*

---

## 4. API 2 — `FR-09`: Discount coupons (ID 7–10)

### 4.1 Bước 1: Generate với AI (ID 7)
*(Chờ thực hiện — mục tiêu $\ge 35$ test cases cho `POST /api/apply-coupon`.)*

### 4.2 Bước 2: Audit — Human Review (ID 8)
*(Chờ thực hiện — đối chiếu 5 điều kiện `C1`–`C5` và công thức giảm giá.)*

### 4.3 Bước 3: Extend — Test cases sinh viên bổ sung (ID 9)
*(Chờ thực hiện — bổ sung $\ge 5$ test cases mới và giải thích nguyên nhân AI bỏ sót.)*

### 4.4 Bước 4: Execute với Postman + Newman (ID 10)
*(Chờ thực hiện — đính kèm header `X-Student-Id: 23120352`, kết quả Newman CLI & HTML report.)*

---

## 5. API 3 — `FR-17`: Coupon management (CRUD) (ID 11–14)

### 5.1 Bước 1: Generate với AI (ID 11)
*(Chờ thực hiện — mục tiêu $\ge 35$ test cases cho `GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id`.)*

### 5.2 Bước 2: Audit — Human Review (ID 12)
*(Chờ thực hiện — đối chiếu `FR-17`, `FR-12`, `SEC-02`, `SEC-03`.)*

### 5.3 Bước 3: Extend — Test cases sinh viên bổ sung (ID 13)
*(Chờ thực hiện — bổ sung $\ge 5$ test cases mới và giải thích nguyên nhân AI bỏ sót.)*

### 5.4 Bước 4: Execute với Postman + Newman (ID 14)
*(Chờ thực hiện — đính kèm header `X-Student-Id: 23120352`, kết quả Newman CLI & HTML report.)*

---

## 6. Tổng hợp thực thi, Tính năng Postman & Anti-AI-Cheat (ID 16, 17, 19)

### 6.1 Bảng Test Summary (ID 19)
*(Chờ cập nhật từ file Excel test cases và kết quả chạy Newman.)*

### 6.2 Danh sách tính năng Postman đã sử dụng (ID 17)
*(Chờ cập nhật: Workspaces, Collections, Environments, Variables, Pre-request & Test Scripts, Data-driven Runner, Monitors/Mock Servers...)*

### 6.3 Bằng chứng Anti-AI-Cheat (ID 16)
- **Header `X-Student-Id: 23120352`:** *(Chờ chèn ảnh chụp Postman Console từ pre-request script.)*
- **Newman Run Output:** *(Chờ chèn kết quả chạy trên `localhost` / `127.0.0.1`.)*

---

## 7. Báo cáo lỗi — Bug Report & GitHub Issues (ID 15)

*(Chờ cập nhật danh sách các bug thực tế phát hiện được trên 3 API, kèm ảnh chụp màn hình và link tới GitHub Issues tại https://github.com/quocthaiLN/software-testing-hw06/issues.)*

---

## 8. Tích hợp CI/CD — GitHub Actions & Newman (ID 18)

- **Cấu hình Pipeline:** *(Chờ cập nhật file `.github/workflows/*.yml`.)*
- **Sample Commit 1 (All API test cases passing):** *(Chờ cập nhật link commit & ảnh chụp pipeline.)*
- **Sample Commit 2 (One test case failing):** *(Chờ cập nhật link commit & ảnh chụp pipeline.)*

---

## 9. Thiết kế AI-driven API Test Generator & Agent Skill (ID 20, 21)

### 9.1 Sơ đồ kiến trúc tự vẽ (ID 20)
*(Chờ chèn sơ đồ tự vẽ — không do AI sinh trực tiếp — và mô tả các thành phần.)*

### 9.2 Pseudocode (ID 20)
*(Chờ cập nhật pseudocode nhận API specification đầu vào và sinh bộ test cases.)*

### 9.3 Agent Skill & Video Demo (ID 21 — Khuyến khích)
*(Chờ cập nhật nếu thực hiện: đường dẫn skill tại `submission/skills/` và link YouTube demo.)*

---

## 10. AI Critique (ID 24) & Phụ lục AI Audit Report (ID 23)

### 10.1 AI Critique (200–300 từ)
*(Chờ hoàn thiện đoạn 200–300 từ tại [AI-Critique-Report.md](AI-Critique-Report.md) và đồng bộ vào mục này.)*

### 10.2 Phụ lục AI Audit Report
Toàn bộ nhật ký tương tác nguyên văn với AI (tên công cụ, ngày giờ, prompt, output) được lưu tại [AI-Audit-Report.md](AI-Audit-Report.md) (và bản xuất PDF `AI-Audit-Report.pdf`).

---

## 11. Tự đánh giá & Kết luận (ID 28)

*(Chờ tổng hợp số liệu cuối cùng và bảng tự chấm điểm theo Assessment Template 30 + 30 + 30 + 10 = 100.)*
