# AI Audit Report

## Tool Declaration (§8 & §9)

I use AI tools for the following tasks, alongside the declared testing toolchain:
- **AI Tool:** Google Antigravity (Gemini 4 Carbon)
- **API Testing & Execution Tool:** Postman + Newman

---

### 1. Session 001 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Carbon)
- **Date and time:** 2026-12-07 14:08 (UTC+07:00)
- **User prompt:**

```text
SESSION 1:
Task: khởi tạo @[submission/requirements-list.json] 
Yêu cầu:
- Đọc các hướng dẫn trong repo và yêu cầu từ @[2026.HW06.API Testing_En.pdf] 
- Tạo danh sách các requirement tại @[submission/requirements-list.json] 
- Danh sách các tính năng được thực hiện API testing: FR-02: Login and account lockout, FR-09: Discount coupons, FR-17: Coupon management (CRUD). Tham khảo @[eshop-sut/api_specification.md] 
- Tool được chọn: Postman + Newman
- GitHub repo: https://github.com/quocthaiLN/software-testing-hw06
```

- **The AI output:**

Đã đọc toàn bộ hướng dẫn trong repository (`AGENTS.md`, `policies.md`, `submission/AGENTS.md`), đề bài `2026.HW06.API Testing_En.pdf` (tr. 1–8) và tài liệu SUT (`eshop-sut/api_specification.md`, `eshop-sut/README.md`, `eshop-sut/backend/server.js`, `eshop-sut/backend/database.js`), từ đó khởi tạo đầy đủ danh sách 30 requirements tại `submission/requirements-list.json` và cập nhật `submission/PROGRESS.md`, `submission/AI-Audit-Report.md`:

1. **Ánh xạ 3 tính năng đã chọn (đủ 3 Pool A, B, C):**
   - **API 1 (Pool A) — `FR-02`: Login and account lockout:** `POST /api/login` (`api_specification.md` §1.2; `README.md` §2 FR-02, §9 SEC-01, SEC-05).
   - **API 2 (Pool B) — `FR-09`: Discount coupons:** `POST /api/apply-coupon` (`api_specification.md` §5.1; `README.md` §4 FR-09 C1–C5, §9 SEC-02, SEC-05), ghi chú kèm endpoint phụ trợ `POST /api/coupon-usage` trong `backend/server.js` phục vụ kiểm thử chuyển trạng thái giới hạn lượt dùng `C5`.
   - **API 3 (Pool C) — `FR-17`: Coupon management (CRUD):** `GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id` (`api_specification.md` §5.2 & §6.4; `README.md` §6 FR-12, FR-17, §9 SEC-02, SEC-03, SEC-05).
2. **Cấu trúc 30 mục yêu cầu (`ID 1`–`ID 30`) trong `submission/requirements-list.json`:**
   - `ID 1`–`ID 2`: Chọn 3 API không trùng nhóm, đối chiếu đặc tả và áp dụng chiến lược AI-First theo từng bước kỹ thuật.
   - `ID 3`–`ID 6`: Pipeline 4 bước (Generate ≥ 35 TCs, Audit VALID/INVALID/INCOMPLETE, Extend ≥ 5 TCs, Execute Postman + Newman) cho **API 1 (`FR-02`)**.
   - `ID 7`–`ID 10`: Pipeline 4 bước tương tự cho **API 2 (`FR-09`)**.
   - `ID 11`–`ID 14`: Pipeline 4 bước tương tự cho **API 3 (`FR-17`)**.
   - `ID 15`–`ID 19`: Báo cáo lỗi kèm GitHub Issues + screenshots, bằng chứng Anti-AI-Cheat (`X-Student-Id: 23120352` console screenshot & Newman `localhost`/`127.0.0.1`), khai thác & liệt kê tính năng Postman, tích hợp CI/CD GitHub Actions (2 sample commits: all-passing & 1-failing), và file Excel test cases + test summary.
   - `ID 20`–`ID 22`: Thiết kế AI-driven API Test Generator với sơ đồ tự vẽ + pseudocode (`mandatory: true`, 10 điểm rubric), hiện thực hóa Agent Skill + video demo YouTube (`mandatory: false`), chuyển đổi OpenAPI + audit (`mandatory: false`).
   - `ID 23`–`ID 30`: AI Audit Report (MD + PDF), AI Critique 200–300 từ (MD + PDF), Git commit log theo từng bước, Main Report (MD + PDF), Public GitHub Repo (`https://github.com/quocthaiLN/software-testing-hw06`), `README.md` (bảng tự chấm 30/30/30/10 & test summary), đóng gói `23120352_HW06_AI_API_<SelfAssessedGrade>.zip`, và chuẩn bị Oral Defense.

---

### 2. Session 001 — Prompt 2

- **Name of the AI tool:** Google Antigravity (Gemini 4 Hydrogen)
- **Date and time:** 2026-12-07 14:44 (UTC+07:00)
- **User prompt:**

```text
SESSION 1
- Đồng ý với kết quả từ @[/home/le-nguyen-quoc-thai/src/school/testing/homework/hw06/submission/requirements-list.json] 
- Thực hiện tạp commit và dựng trước khung cho @[submission/Main-Report.md] 
```

- **The AI output:**

Đã dựng khung báo cáo chính tại `submission/Main-Report.md` (11 mục bám sát `requirements-list.json` từ `ID 1` đến `ID 30`), cập nhật trạng thái `ID 26` sang `IN PROGRESS`, cập nhật `submission/PROGRESS.md` và tạo commit Git cho bước khởi tạo Session 001.

---

### 3. Session 002 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-07 15:07 (UTC+07:00)
- **User prompt:**

```text
/plan 
SESSION 2: thực hiện API test trên FR-02
Yêu cầu:
- Thiết kế đúng 35 test case cho tính năng Login and account lockout tại endpoint POST /api/login
- Đặc tả tính năng:
 - Endpoint và Body
Endpoint: POST /api/login
Body (JSON):
{
  "email": "test@domain.com",
  "password": "Password123!"
}
Phản hồi thành công (200 OK): Trả về chuỗi JWT token và thông tin user.
 - Nghiệp vụ
FR-02: Đăng nhập & Khóa tài khoản
Người dùng nhập Email và Mật khẩu.
Sau mỗi lần đăng nhập sai, hệ thống tăng bộ đếm lên đúng 1 đơn vị.
Nếu đăng nhập sai từ 3 lần trở lên liên tiếp, tài khoản bị tạm khóa 30 giây (môi trường demo). Hệ thống trả về thông báo lỗi phù hợp; không để lộ chi tiết nguyên nhân.
Đăng nhập thành công trả về JWT Token. Token được lưu phía client và gửi kèm tất cả các yêu cầu có xác thực qua header Authorization: Bearer <token>.
Trường email phải dùng type="email" (có validate HTML5 format).
 - Áp dụng các kỹ thuật: Domain partitioning, BVA trên các trường email, password; state transitions trên số trạng thái tài khoản; Security Testing - đảm bảo các yêu cầu bảo mật tại Security Requirements của @[eshop-sut/README.md] của eshop-sut; Schema phải khớp với đặc tả API tại @[eshop-sut/api_specification.md] 
 - Quan trọng đặc tả test data theo nguyên tắc mỗi testcase tự dựng dữ liệu nó cần, chạy độc lập, và dọn dẹp sau khi xong. 
 - Cách thức triển khai test data: không gửi từng request để tạo điều kiện, sử dụng script để tạo test data độc lập tại database
```

- **The AI output:**

Đã lập kế hoạch và hoàn thiện bộ thiết kế **đúng 35 test cases** cho **API 1 (`FR-02`: `POST /api/login`, `ID 3`)** kèm hệ thống quản lý test data độc lập trực tiếp tại SQLite:

1. **Bộ dữ liệu chuẩn hóa (`submission/tests/fr02/fr02-testdata.json`):** Gồm đúng 35 test cases (`FR02-TC01`–`FR02-TC35`) phân bổ trên 4 nhóm: 12 Domain Partitioning & BVA (`email` 6–254 ký tự, `password` 0/8/128 ký tự, định dạng HTML5, case-sensitivity), 9 State Transitions (`S0(0) -> S1(1) -> S2(2) -> S3(Locked 30s) -> S4(Expired) -> S0/S1`), 9 Security Testing (`SEC-01` plaintext response/storage, `SEC-02`/`SEC-03` JWT & role, `SEC-04` XSS, `SEC-05` SQLi, `SEC-06` Mass Assignment, chống User Enumeration) và 5 Schema Validation (`200`, `401`, `403`, sai kiểu dữ liệu, body rỗng).
2. **Script Test Data độc lập trực tiếp trên SQLite (`submission/tests/fr02/fr02-db-manager.js`):** Cung cấp 4 lệnh CLI `seed`, `cleanup`, `verify`, `status` (hỗ trợ lọc từng `--tc`), chèn trực tiếp 27 bản ghi `users` độc lập với email riêng và trạng thái `login_attempts` / `locked_until` chính xác mà không gửi chuỗi HTTP request dựng điều kiện, bảo vệ 2 tài khoản mặc định (`admin@eshop.com`, `test@eshop.com`).
3. **Tài liệu đặc tả (`submission/tests/fr02/fr02-testcases-spec.md`) & cập nhật theo dõi:** Hoàn thiện bảng 35 test cases, sơ đồ trạng thái, JSON Schemas (`loginSuccess200`, `loginError`); kiểm chứng thành công vòng đời `seed -> status -> verify -> cleanup -> status` trên `eshop-sut/backend/database.sqlite`; cập nhật `Main-Report.md` (§3.1), `requirements-list.json` (`ID 3` → `DONE`) và `PROGRESS.md` (Session 002).

---

### 4. Session 002 — Prompt 2

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-07 15:32 (UTC+07:00)
- **User prompt:**

```text
SESSION 2:
- Sau khi đánh giá testcase, tôi có đề xuất bổ sung các testcase sau đồng thời bổ sung lý do vì sao AI lại bỏ sót tại báo @[/home/le-nguyen-quoc-thai/src/school/testing/homework/hw06/submission/tests/fr02/fr02-testcases-spec.md] 
Bypass khóa tài khoản bằng biến thể chữ hoa/thường hoặc khoảng trắng trên email (State Transition + Security)
Vì sao AI bỏ sót:
Model limitations: AI coi email là khóa định danh chuỗi tĩnh nên chỉ kiểm tra trạng thái S3 (Locked) bằng đúng chuỗi đã seed.
Characteristics of the API: Đặc thù SQLite dùng phép so sánh = phân biệt chữ hoa/thường (BINARY collation) nếu không chuẩn hóa LOWER(TRIM(email)), dẫn đến lệch ngữ nghĩa nhận diện email thực tế.

Cô lập trạng thái khóa giữa hai tài khoản khác nhau (State Transition — Cross-Account Isolation)
Race Condition (TOCTOU) trên bộ đếm login_attempts khi gửi đồng thời nhiều request sai (Security + State Transition)
Vì sao AI bỏ sót:
Prompt quality: Prompt nhấn mạnh nguyên tắc mỗi test case tự dựng 1 tập dữ liệu độc lập cho 1 tài khoản, khiến AI chỉ mô hình hóa máy trạng thái đơn người dùng (single-actor FSM) mà bỏ qua kiểm thử cô lập giữa nhiều tài khoản (multi-tenant side effects).
Race Condition (TOCTOU) trên bộ đếm login_attempts khi gửi đồng thời nhiều request sai (Security + State Transition)
Vì sao AI bỏ sót:
Model limitations & Characteristics of the API: Mô hình sinh test case API mặc định tư duy theo luồng tuần tự (request → response nối tiếp nhau, phù hợp với cách chạy tuần tự của Postman/Newman), ít khi tự sinh kịch bản đồng thời (concurrency/race condition) cho các endpoint có cơ chế đọc–tính–ghi (read-modify-write) trên CSDL nếu không được chỉ định rõ trong prompt.


Gửi JSON hỏng cú pháp (Malformed JSON) hoặc sai Content-Type (text/plain) gây rò rỉ Stack Trace (Security + Protocol Robustness)
Vì sao AI bỏ sót:
Prompt quality & Characteristics of the API: Đặc tả trong prompt ấn định sẵn Body (JSON) và nhấn mạnh JSON Schema (TC31–TC35), nên AI mặc định payload luôn là JSON parse được mà bỏ qua lớp parser HTTP (body-parser của Express dễ trả HTML stack trace khi gặp JSON hỏng hoặc req.body === undefined khi sai Content-Type).


Kiểm thử giả mạo / chỉnh sửa JWT Token (tampered payload & alg: none) khi sử dụng ở header Authorization: Bearer (Security — SEC-02, SEC-03, FR-02)
Vì sao AI bỏ sót:
Prompt quality & Characteristics of the API: Prompt khoanh vùng chặt vào duy nhất endpoint POST /api/login, khiến AI chỉ dừng ở việc kiểm tra định dạng/claim của chuỗi JWT trả về (FR02-TC28) mà bỏ sót vế sau trong đặc tả FR-02 ("Token được lưu phía client và gửi kèm tất cả các yêu cầu có xác thực qua header Authorization: Bearer <token>"), vốn đòi hỏi kiểm thử liên endpoint (cross-endpoint token verification).
```

- **The AI output:**

Đã tích hợp đầy đủ **5 test cases mở rộng do sinh viên thiết kế (`FR02-TC36` – `FR02-TC40`, Bước 3 / `ID 5`)** cùng bảng phân tích nguyên nhân AI bỏ sót (theo 3 nhóm *Model limitations*, *Prompt quality*, *Characteristics of the API*) vào toàn bộ hệ thống tài liệu và test data của `FR-02`:

1. **`submission/tests/fr02/fr02-testcases-spec.md`:** Nâng tổng số test cases lên **40** (35 AI + 5 Extended), bổ sung mục **§4.5** với bảng đặc tả đầy đủ 5 test cases (`FR02-TC36`: Bypass khóa bằng chữ hoa/thường & khoảng trắng email; `FR02-TC37`: Cô lập trạng thái khóa giữa 2 tài khoản độc lập; `FR02-TC38`: Race Condition TOCTOU đồng thời trên `login_attempts`; `FR02-TC39`: Malformed JSON / `Content-Type: text/plain` kiểm tra rò rỉ Stack Trace; `FR02-TC40`: Giả mạo JWT `tampered payload` & `alg: none` liên endpoint) và bảng phân tích lý do AI bỏ sót.
2. **`submission/tests/fr02/fr02-testdata.json` & `submission/tests/fr02/fr02-db-manager.js`:** Bổ sung `FR02-TC36`–`FR02-TC40` kèm metadata `whyAiMissed`; nâng cấp `fr02-db-manager.js` hỗ trợ `dbSeed` dạng mảng cho kiểm thử đa tài khoản (`FR02-TC37`), kiểm tra `byEmail` và `min_login_attempts` (tổng 32 bản ghi `users` độc lập trên 31/40 TCs), kiểm chứng thành công vòng đời `seed -> status -> verify -> cleanup`.
3. **Đồng bộ báo cáo & theo dõi:** Cập nhật `submission/Main-Report.md` (§3.3), đánh dấu `ID 5` → `DONE` trong `submission/requirements-list.json`, và ghi nhận vào `submission/PROGRESS.md`.

---

### 5. Session 002 — Prompt 3

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-07 15:39 (UTC+07:00)
- **User prompt:**

```text
SESSION 2: chỉnh sửa cuối, cập nhật Human Audit và commit
- Yêu cầu:
 - Loại bỏ metadata source: "student-extended" và whyAiMissed khỏi FR02-TC36–FR02-TC40 tại @[/home/le-nguyen-quoc-thai/src/school/testing/homework/hw06/submission/tests/fr02/fr02-testdata.json] 
 - Cập nhật ID 4 - Human Audit
 - Tạo commit
```

- **The AI output:**

Đã hoàn tất chỉnh sửa cuối, cập nhật Human Audit (`ID 4`) và tạo Git commit cho toàn bộ bước thiết kế–audit–mở rộng của `FR-02`:

1. **Làm sạch `submission/tests/fr02/fr02-testdata.json`:** Loại bỏ hoàn toàn trường `source` và `whyAiMissed` khỏi `FR02-TC36`–`FR02-TC40` để thống nhất cấu trúc runtime của cả 40 test cases.
2. **Hoàn thiện Human Audit (`ID 4`):** Rà soát 100% (35/35) test cases AI sinh (`FR02-TC01`–`FR02-TC35`) tại `submission/tests/fr02/fr02-testcases-spec.md` (§6) và `submission/Main-Report.md` (§3.2) với kết quả **31 `VALID` / 4 `INCOMPLETE` / 0 `INVALID`**; áp dụng bản sửa hoàn chỉnh cho 4 case `INCOMPLETE` (`FR02-TC23` bổ sung audit read-only `test@eshop.com` trong `fr02-db-manager.js`, `FR02-TC26` bổ sung `dbPostCheck`, `FR02-TC28` bổ sung `followUpAuthCheck` gửi `Authorization: Bearer <token>`, `FR02-TC29` đối chiếu tương đương `FR02-TC03` + `forbiddenErrorKeywords`), đánh dấu `ID 4` → `DONE` trong `submission/requirements-list.json`.
3. **Kiểm chứng & Git Commit:** Kiểm tra JSON hợp lệ, chạy vòng đời SQLite (`seed` → `verify --tc FR02-TC23` → `cleanup` → `status`), cập nhật `submission/PROGRESS.md` và tạo commit trong `submission/`.
