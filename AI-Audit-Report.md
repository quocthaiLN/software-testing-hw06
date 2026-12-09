# AI Audit Report

| Thông tin | Giá trị |
| --- | --- |
| **Sinh viên** | Le Nguyen Quoc Thai |
| **MSSV** | 23120352 |
| **Bài tập** | HW06-AI — API Testing (EShop SUT) |
| **Public GitHub Repository** | [quocthaiLN/software-testing-hw06](https://github.com/quocthaiLN/software-testing-hw06) |
| **Báo cáo chính** | [Main-Report.md](Main-Report.md) · [README.md](README.md) · [AI-Critique-Report.md](AI-Critique-Report.md) |

## Tool Declaration (§8 & §9)

I use AI tools for the following tasks, alongside the declared testing toolchain:
- **AI Tool:** Google Antigravity (Gemini 4 Carbon / Hydrogen / Neon)
- **API Testing & Execution Tool:** Postman + Newman (`v6.2.3`)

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

---

### 6. Session 003 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-07 16:05 (UTC+07:00)
- **User prompt:**

```text
/plan 
SESSION 3: thực hiện API testing
Yêu cầu:
- Tạo collection cho tính năng FR-02: Login and account lockout
- Testcase được mô tả tại @[submission/tests/fr02] 
- Đầu ra là 1 file .json mô tả collection và 1 file .json mô tả environment đặt tại @[submission/tests/fr02/postman] 
- Cấu trúc: tạo 1 collection mới vơi tên FR-02: Login and account lockout, bên trong chứa danh sách các testcase.  .Mỗi request phải thực hiện
  - Pre-request Script: chạy trước khi gửi (tạo dữ liệu, set biến, ký request).
  - Post-response (Tests): chạy sau khi nhận response, dùng pm.test() và pm.expect() để assert.
```

- **The AI output:**

Đã lập kế hoạch chi tiết và tạo hoàn chỉnh bộ Postman Collection và Environment cho **API 1 (`FR-02`: Login and account lockout)** tại `submission/tests/fr02/postman/`:

1. **Collection (`FR02-Login-and-Account-Lockout.postman_collection.json`):** Tên `FR-02: Login and account lockout` (Postman v2.1.0), tổ chức thành **5 thư mục** với **45 request items** bao phủ đủ **40 test cases** (`FR02-TC01`–`FR02-TC40`, trong đó các TC liên endpoint như `TC28`, `TC37`, `TC39`, `TC40` được tách bước rõ ràng và gọi đúng endpoint `GET /api/orders/my-orders` của SUT).
2. **100% Pre-request & Post-response Scripts:** Mỗi request đều thực thi Pre-request Script (tự động gắn header `X-Student-Id: 23120352`, sinh `X-Request-Id`/`X-Request-Timestamp`, ký `X-Request-Signature` bằng HMAC-SHA256 và nạp/tạo biến payload động) và Post-response Script (dùng `pm.test()`, `pm.expect()`, `Ajv` kiểm tra JSON Schema, mã trạng thái, cấu trúc JWT và không rò rỉ dữ liệu nhạy cảm; tổng **93 assertions**).
3. **Environment (`EShop-Local.postman_environment.json`):** Tên `EShop Local - FR-02` gồm 14 biến môi trường (`baseUrl: http://localhost:3000`, `studentId: 23120352`, `signingSecret`, các biến token/response runtime). Đã kiểm chứng thực thi thực tế bằng Newman trên SUT cục bộ (`http://localhost:3000`) đạt `84/93` assertions PASS và `9` FAIL (đều là bug thực tế của SUT).

---

### 7. Session 003 — Prompt 2

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-07 16:24 (UTC+07:00)
- **User prompt:**

```text
SESSION 3: đánh giá kết quả
- Từ script chạy postman bạn thực hiện
- Tôi đã import và chạy trên POSTMAN. Nhưng hiện tại POSTMAN chỉ hiện thị số pre, post script đã PASS hay FAIL và tôi chưa thấy chỗ nào xác định testcase đã PASS hay FAIL
```

- **The AI output:**

Đã phân tích 2 ảnh chụp Postman Runner GUI sinh viên gửi kèm và giải thích rõ 2 vấn đề cốt lõi:

1. **Cơ chế đếm của Postman Runner:** Postman Runner đếm tổng số lệnh `pm.test()` (**93 assertions**) thay vì gom theo từng request/testcase (**40 TCs**), trong đó 1 testcase được xác định là **PASS** khi và chỉ khi **tất cả** `pm.test()` (API layer) và kiểm tra hậu điều kiện CSDL (`fr02-db-manager.js verify`, DB layer) của testcase đó đều đạt.
2. **Nguyên nhân lần chạy GUI đầu tiên có 43/93 assertions FAIL:** Do CSDL SQLite đã được dọn sạch (`0/32` test users) sau lần chạy thử trước đó; khi sinh viên chạy `node submission/tests/fr02/fr02-db-manager.js seed` rồi chạy lại trên Postman GUI, kết quả khớp chính xác **`84 PASS / 9 FAIL`**. Đồng thời đề xuất 2 phương án hiển thị PASS/FAIL theo từng testcase (phương án 1: gộp 1 `pm.test()`/TC; phương án 2: giữ nguyên 93 assertions chi tiết và viết script Newman tổng hợp từng testcase).

---

### 8. Session 003 — Prompt 3

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-07 16:44 (UTC+07:00)
- **User prompt:**

```text
SESSION 3: 
- Chấp nhận phương án 2 nhưng sẽ có thay đổi khác. script newman xuất kết quả của các testcase dưới dạng json
- Yêu cầu:
 - Viết script
 - Chạy test lại
 - Bổ sung các bước chạy vào report
 - Tổng hợp kết quả từng testcase từ json
```

- **The AI output:**

Đã triển khai phương án 2 mở rộng theo đúng yêu cầu:

1. **Viết script tự động hóa (`submission/tests/fr02/run-fr02-newman.js`):** Thực hiện trọn gói quy trình khép kín trong 1 lệnh `node submission/tests/fr02/run-fr02-newman.js`: warm-up Newman → `fr02-db-manager.js seed` → chạy Newman với `--reporters cli,json` xuất `submission/tests/fr02/results/fr02-newman-raw.json` → chạy ngay `fr02-db-manager.js verify` (trước khi timer khóa 25s hết hạn) → `fr02-db-manager.js cleanup` → gom nhóm & khử trùng lặp `pm.sendRequest` (`FR02-TC38`) để xuất bảng kết quả chuẩn hóa theo **40 test cases** tại `submission/tests/fr02/results/fr02-testcases-results.json`.
2. **Chạy test lại & xác thực:** Khôi phục file Collection bị thiếu sau thao tác export GUI, chạy thực tế trên `http://localhost:3000`: **49/49** requests mang header `X-Student-Id: 23120352`, **90/90** pre-request scripts, **45/45** test scripts, **84/93** assertions PASS (`9` FAIL); tổng hợp **40 TCs**: **34/40 PASS (6 FAIL)** tầng API, **16/23 PASS (7 FAIL)** tầng DB, **28/40 PASS (12 FAIL)** tổng hợp; CSDL sau chạy sạch `0/32` test users.
3. **Cập nhật báo cáo & theo dõi:** Bổ sung đầy đủ các bước chạy (tự động + Postman GUI), bảng chỉ số tổng quan và bảng kết quả chi tiết **40/40 test cases** từ JSON vào `submission/Main-Report.md` (§3.4); đánh dấu `ID 6` → `DONE` trong `submission/requirements-list.json` và ghi log vào `submission/PROGRESS.md`.

---

### 9. Session 003 — Prompt 4

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-07 16:51 (UTC+07:00)
- **User prompt:**

```text
SESSION 3: tổng kết
tạo Git commit cho Session 3 + cập nhật AI-Audit-Report.md, viết Bug Report (ID 15) cho các lỗi FR-02
```

- **The AI output:**

Đã hoàn tất tổng kết Session 003:

1. **Git Commit tách bước (`ID 25`):** Tạo commit riêng cho bước thực thi **FR-02 Step 4 (`ID 6`)** (`3aecb20`), sau đó tạo commit riêng cho bước **FR-02 Bug Reports (`ID 15`) & cập nhật `AI-Audit-Report.md` (`ID 23`)**.
2. **Viết Bug Report cho toàn bộ lỗi FR-02 (`ID 15`):** Tạo hồ sơ chi tiết **6 bugs thực tế** (`BUG-FR02-01`–`BUG-FR02-06`, gồm 4 bug từ AI+Audit và 2 bug từ Student-Extended) tại `submission/issues/fr02-bugs.md` kèm bước tái hiện, Expected vs Actual, trích dẫn root cause tại `eshop-sut/backend/server.js` và đề xuất sửa lỗi; đồng bộ bảng tổng hợp vào `submission/Main-Report.md` (§7).
3. **Cập nhật nhật ký & theo dõi:** Ghi nguyên văn toàn bộ 4 prompts của Session 003 vào `submission/AI-Audit-Report.md`, cập nhật `submission/requirements-list.json` (`ID 15` & `ID 26` → `IN PROGRESS`, cập nhật evidence cho `ID 23`, `ID 25`) và cập nhật `submission/PROGRESS.md`.

---

### 10. Session 004 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 20:07 (UTC+07:00)
- **User prompt:**

```text
SESSION 4: thực hiện API test trên API FR-09: Mã Giảm Giá (Coupon)
Yêu cầu:
- Thiết kế đúng 35 test case cho mỗi API POST /api/apply-coupon (đọc @[eshop-sut/api_specification.md]  )và POST /api/coupon-usage (đọc @[eshop-sut/backend/server.js])
- Đặc tả tính năng:
 - Endpoint và Body
Endpoint: POST /api/apply-coupon
Mô tả: Tính toán tổng tiền sau khi giảm. Trả về cấu trúc JSON chứa discount_amount và final_amount.
Body (JSON):
{
  "code": "SAVE10",
  "total_amount": 500000,
  "user_id": 1
}
 - Nghiệp vụ
FR-09: Mã Giảm Giá (Coupon)
Tại bước Checkout, người dùng có thể nhập mã giảm giá. Hệ thống áp dụng giảm giá dựa trên 5 điều kiện sau, tất cả phải thỏa mãn:

#	Điều kiện	Mô tả
C1	Mã tồn tại	Mã phải có trong CSDL và đang hoạt động (is_active = 1)
C2	Còn hạn sử dụng	Ngày hiện tại phải trước expired_at
C3	Đủ ngưỡng đơn hàng	Tổng đơn hàng >= (lớn hơn hoặc bằng) min_order_amount
C4	Đã đăng nhập	Người dùng phải có JWT Token hợp lệ
C5	Chưa dùng hết lượt	Số lần đã dùng mã này của user < max_uses_per_user
Công thức tính giảm giá:

Loại percent: discount_amount = total × discount_value / 100
Loại fixed: discount_amount = discount_value
final_amount = total - discount_amount
 - Áp dụng các kỹ thuật: Domain partitioning, BVA trên các trường total_amount, code và các giá trị kết quả của POST /api/apply-coupon, Loại, Giá trị, Ngưỡng tối thiểu, Hạn dùng, Số lần/người; state transitions trên số lượt dùng; Security Testing - đảm bảo các yêu cầu bảo mật tại Security Requirements của README.md của eshop-sut; Schema phải khớp với đặc tả API tại api_specification.md 
 - Quan trọng đặc tả test data theo nguyên tắc mỗi testcase tự dựng dữ liệu nó cần, chạy độc lập, và dọn dẹp sau khi xong. 
 - Cách thức triển khai test data: không gửi từng request để tạo điều kiện, sử dụng script để tạo test data độc lập tại database
```

- **The AI output:**

Đã hoàn tất thiết kế **70 test cases độc lập** cho **API 2 (`FR-09`: Mã Giảm Giá — `ID 7`)**, gồm **đúng 35 test cases cho `POST /api/apply-coupon`** (`FR09-AC-TC01`–`FR09-AC-TC35`) và **đúng 35 test cases cho `POST /api/coupon-usage`** (`FR09-CU-TC01`–`FR09-CU-TC35`), kèm script quản lý test data trực tiếp trên SQLite:

1. **Dữ liệu chuẩn hóa (`submission/tests/fr09/fr09-testdata.json`):**
   - `POST /api/apply-coupon` (35 TCs): 15 Domain Partitioning & BVA (trên `code`, `type`, `discount_value`, `min_order_amount`, `total_amount`, `expired_at` `now ± 60s`, và giá trị kết quả `discount_amount`/`final_amount`), 7 State Transitions trên số lượt dùng (`0/1`, `1/1`, `0/2`, `1/2`, `2/2`, `3/2`, cô lập 2 user), 8 Security Testing (`SEC-01`–`SEC-07`: thiếu JWT/JWT sai/hết hạn ở `C4`, bypass `C5` khi bỏ `user_id`, IDOR mạo danh `user_id`, SQLi, XSS, Data Exposure), 5 Schema Validation (`applyCouponSuccess200`, `apiError`, type safety).
   - `POST /api/coupon-usage` (35 TCs): 12 Domain Partitioning & BVA (valid `percent`/`fixed`, `coupon_id` không tồn tại, mã `is_active=0`, mã hết hạn, `0`, `-1`, `1.5`, `INT32_MAX`, `{}`, `null`), 9 State Transitions (`0/1->1/1`, `1/1->Blocked`, `0/2->1/2->2/2->Blocked`, `2/3->3/3->Blocked`, cô lập đa user và đa coupon), 9 Security Testing (thiếu JWT, `Bearer` rỗng, chữ ký sai, JWT hết hạn, `alg: none`, IDOR `user_id`, SQLi, XSS, lộ thông tin), 5 Schema Validation (`couponUsageSuccess200`, `401`, `403`, sai kiểu object, chống ghi đè `used_at`/`role`).
2. **Script DB Test Data độc lập (`submission/tests/fr09/fr09-db-manager.js`):**
   - Tương tác trực tiếp `eshop-sut/backend/database.sqlite` với 4 lệnh `seed`, `cleanup`, `verify`, `status` (hỗ trợ `--tc`, `--api`, `--json`), dựng **71 users duy nhất**, **56 coupons duy nhất** và **21 dòng `coupon_usage`** không cần chuỗi HTTP request; bảo vệ `2/2` user gốc và `4/4` mã gốc SUT.
   - Đã chạy kiểm chứng thực tế vòng đời `seed` → `status` → `verify` → `cleanup` → `status` thành công (`0/71`, `0/56`, `0` usages sau dọn dẹp).
3. **Đặc tả & Cập nhật tài liệu:** Tạo `submission/tests/fr09/fr09-testcases-spec.md`, cập nhật `submission/Main-Report.md` (§4.1), `submission/requirements-list.json` (`ID 7` → `DONE`) và `submission/PROGRESS.md` (Session 004).

---

### 11. Session 004 — Prompt 2

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 20:30 (UTC+07:00)
- **User prompt:**

```text
SESSION 4: 
Sau khi review 35 testcase sẵn có tất cả đề VALID. tôi đề nghị bổ sung danh sách testcase sau cho mỗi API

1. API POST /api/apply-coupon — 5 Test Cases bị bỏ sót
#	Tên Test Case	Kỹ thuật / Nhóm	Mô tả đầu vào & Kỳ vọng	Lý do bị bỏ sót
1	Chuẩn hóa code (chữ thường & khoảng trắng đầu/cuối)	Equivalence Partitioning (Normalization)	Gửi "code": " fr09_code " khi DB lưu "FR09_CODE". Kỳ vọng hệ thống chuẩn hóa (trim + không phân biệt hoa-thường) hoặc có quy ước lỗi rõ ràng, nhất quán.	Bộ 35 TC chỉ kiểm tra code khớp chính xác, rỗng "", hoặc không tồn tại; bỏ qua hành vi copy-paste thực tế của người dùng và tính phân biệt hoa-thường mặc định của SQLite (WHERE code = ?).
2	Thiếu total_amount hoặc total_amount = 0 (min_order_amount = 0)	BVA & Required Field Validation	Gửi {"code":"...", "user_id": <id>} (thiếu total_amount) hoặc total_amount = 0 với mã min = 0. Kỳ vọng: thiếu trường phải trả 400 báo thiếu total_amount (không báo nhầm "chưa đủ ngưỡng"); đơn 0đ phải xử lý nhất quán (final_amount = 0).	Bộ 35 TC chỉ thử total_amount = -100000 (TC11) và chuỗi "invalid_number" (TC35), bỏ sót biên 0 và trường hợp thiếu field hoàn toàn.
3	Vi phạm đồng thời nhiều điều kiện (C2 Hết hạn + C3 Chưa đủ ngưỡng)	Decision Table / Multi-condition Priority	Mã đã hết hạn (expired_at < now) và total_amount < min_order_amount. Kỳ vọng: ưu tiên báo lỗi C2 ("Mã giảm giá đã hết hạn") trước C3 để tránh lừa người dùng mua thêm hàng rồi mới báo hết hạn.	AI thường sinh test theo kiểu cô lập từng điều kiện (1-way testing). Trong server.js, code kiểm tra total_amount > min_order_amount trước expired_at nên trả sai thông báo.
4	Tính Idempotent khi gọi lặp lại trước Checkout	State / Side-Effect Verification	Gọi POST /api/apply-coupon liên tiếp 2–3 lần cùng 1 user với mã max_uses_per_user = 1. Kỳ vọng: cả 3 lần đều trả 200 OK giống nhau và bảng coupon_usage vẫn có count = 0.	Bộ 35 TC chỉ gửi 1 request đơn lẻ cho mỗi TC, không kiểm chứng rằng thao tác xem trước (preview) nhiều lần khi chỉnh giỏ hàng không làm tiêu thụ lượt dùng C5.
5	Malformed JSON / Sai Content-Type (text/plain)	Protocol & Error Handling (SEC-01)	Gửi body JSON vỡ cú pháp ({"code": "ABC",) hoặc header Content-Type: text/plain. Kỳ vọng: trả 400 Bad Request dạng JSON { "error": ... }, không crash 500 và không lộ HTML stack trace.	Nhóm Schema/Protocol (TC31–TC35) chỉ kiểm tra JSON hợp lệ về mặt cú pháp, bỏ sót lỗi ở tầng parser/middleware của Express.
2. API POST /api/coupon-usage — 5 Test Cases bị bỏ sót
#	Tên Test Case	Kỹ thuật / Nhóm	Mô tả đầu vào & Kỳ vọng	Lý do bị bỏ sót
1	Race Condition (Gửi đồng thời 2+ request khi còn 1 lượt 0/1)	Concurrency / TOCTOU	Bắn song song 2–5 request POST /api/coupon-usage cùng lúc cho user ở trạng thái 0/1 (max_uses_per_user = 1). Kỳ vọng: chỉ đúng 1 request thành công 200 OK, các request còn lại bị chặn 400/409, DB chỉ có count = 1.	Toàn bộ nhóm State Transition (TC13–TC21) chỉ chạy tuần tự 1 request tại một thời điểm, bỏ sót lỗ hổng tranh chấp đồng thời cực kỳ phổ biến ở tính năng giới hạn lượt dùng.
2	Ép kiểu ngầm trên coupon_id (true, "1", [1])	Type Coercion / Input Validation	Gửi {"coupon_id": true} hoặc {"coupon_id": [1]} hoặc {"coupon_id": "1"}. Kỳ vọng: từ chối 400 Bad Request với kiểu không phải integer (true, [1]), không để SQLite tự ép true -> 1 rồi chèn nhầm vào coupon có id = 1.	Bộ 35 TC chỉ kiểm tra số thực (1.5), null, chuỗi SQLi/XSS, và object {"id":1} (TC34), bỏ sót các kiểu dữ liệu hay bị JavaScript/SQLite ép kiểu ngầm (boolean, array, numeric string).
3	Orphaned JWT (User đã bị xóa khỏi DB nhưng JWT vẫn còn hạn)	Security / Data Integrity (SEC-02)	Tạo JWT hợp lệ cho user, sau đó xóa user khỏi bảng users, rồi gọi POST /api/coupon-usage. Kỳ vọng: trả 401/403 và không chèn bản ghi mồ côi vào coupon_usage.	Các TC bảo mật (TC22–TC26) chỉ kiểm tra tính hợp lệ mật mã của JWT (thiếu, sai chữ ký, hết hạn, alg: none), bỏ sót trường hợp JWT hợp lệ nhưng thực thể user không còn tồn tại (do SQLite mặc định không bật foreign_keys).
4	Sai Content-Type (text/plain) / Body rỗng gây req.body là undefined	Protocol & Crash Resistance (SEC-01)	Gửi POST /api/coupon-usage với JWT hợp lệ nhưng header Content-Type: text/plain (hoặc không gửi body). Kỳ vọng: trả 400 Bad Request JSON sạch, không crash 500.	Tại server.js, dòng const { coupon_id } = req.body; sẽ ném TypeError và trả 500 kèm stack trace nếu req.body là undefined. Bộ 35 TC chỉ test {} với application/json (TC11).
5	Đồng bộ luồng liên API (apply-coupon → coupon-usage → apply-coupon)	Cross-Endpoint / E2E Consistency	Với mã max = 1: (1) apply-coupon trả 200 OK → (2) coupon-usage ghi nhận 200 OK → (3) gọi lại apply-coupon phải bị chặn 400 Bad Request (C5).	Do nguyên tắc cô lập từng API khi tạo 35 TC riêng biệt, chưa có TC nào xác minh 2 endpoint dùng chung một nguồn trạng thái coupon_usage nhất quán xuyên suốt chu trình checkout.
```

- **The AI output:**

Đã ghi nhận kết quả **Human Audit (`ID 8`)** và bổ sung hoàn chỉnh **10 test cases mở rộng (`ID 9`)** cho **API 2 (`FR-09`)**, nâng tổng bộ test lên **80 test cases độc lập** (`40` `POST /api/apply-coupon` + `40` `POST /api/coupon-usage`):

1. **Cập nhật dữ liệu & DB manager (`submission/tests/fr09/fr09-testdata.json`, `fr09-db-manager.js`):**
   - Thêm 5 TCs cho `POST /api/apply-coupon`: `FR09-AC-TC36` (chuẩn hóa `code` hoa/thường & khoảng trắng), `FR09-AC-TC37` (thiếu `total_amount` & biên `total_amount = 0`), `FR09-AC-TC38` (ưu tiên lỗi `C2` + `C3`), `FR09-AC-TC39` (Idempotency 3 lần liên tiếp), `FR09-AC-TC40` (Malformed JSON & `Content-Type: text/plain`).
   - Thêm 5 TCs cho `POST /api/coupon-usage`: `FR09-CU-TC36` (Race Condition 5 requests song song ở `0/1`), `FR09-CU-TC37` (ép kiểu ngầm `true`, `[1]`, `"1"`), `FR09-CU-TC38` (Orphaned JWT cho user không tồn tại), `FR09-CU-TC39` (`text/plain` / body rỗng gây `req.body === undefined`), `FR09-CU-TC40` (đồng bộ liên API `apply-coupon` → `coupon-usage` → `apply-coupon`).
   - Kiểm chứng vòng đời SQLite `seed` → `status` (`80/80` users, `65/65` coupons, `21` usages) → `verify` (`FR09-AC-TC36`, `FR09-CU-TC38` PASS) → `cleanup` → `status` (`0/80`, `0/65`, `0` usages; protected defaults `2/2`, `4/4` nguyên vẹn).
2. **Cập nhật tài liệu đặc tả & báo cáo:** Bổ sung Mục 7 (Human Audit `70/70 VALID`) và Mục 8 (10 Extended TCs + bảng *Why AI Missed Them*) vào `submission/tests/fr09/fr09-testcases-spec.md`; cập nhật `submission/Main-Report.md` (§4.2, §4.3), `submission/requirements-list.json` (`ID 8`, `ID 9` → `DONE`) và `submission/PROGRESS.md`.

---

### 12. Session 004 — Prompt 3

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 21:20 (UTC+07:00)
- **User prompt:**

```text
/plan 
SESSION 4: thực hiện API testing trên API FR-09: Mã Giảm Giá (Coupon)
Yêu cầu:
- Tạo collection cho tính năng FR-09: Mã Giảm Giá / Discount Coupons
- Testcase được mô tả tại 
- Đầu ra là 1 file .json mô tả collection và 1 file .json mô tả environment đặt tại @[submission/tests/fr09] 
- Cấu trúc: tạo 1 collection mới vơi tên FR-09: Discount coupons, bên trong chứa danh sách các testcase.  .Mỗi request phải thực hiện
  - Pre-request Script: chạy trước khi gửi (tạo dữ liệu, set biến, ký request).
  - Post-response (Tests): chạy sau khi nhận response, dùng pm.test() và pm.expect() để assert.
```

- **The AI output:**

Đã lập kế hoạch chi tiết và triển khai hoàn chỉnh bộ kiểm thử Postman + Newman cho **API 2 (`FR-09`: Discount coupons — `ID 10`)** tại `submission/tests/fr09/`:

1. **Collection (`submission/tests/fr09/FR09-Discount-Coupons.postman_collection.json`):** Tên `FR-09: Discount coupons` (Postman v2.1.0), tổ chức thành **2 thư mục API × 5 nhóm kỹ thuật** với **89 request items** bao phủ toàn bộ **80 test cases** (`40` `POST /api/apply-coupon` + `40` `POST /api/coupon-usage`). 100% requests có Pre-request Script (gắn `X-Student-Id: 23120352`, ký `X-Request-Signature` bằng HMAC-SHA256, sinh JWT theo đủ 7 `auth.mode`, giải mã `$USER_ID:`/`$COUPON_ID:` động) và Post-response Script (dùng `pm.test()`, `pm.expect()`, `Ajv` JSON Schema validator; xử lý cả concurrency 5 requests song song tại `FR09-CU-TC36`).
2. **Environment (`submission/tests/fr09/EShop-Local-FR09.postman_environment.json`):** Tên `EShop Local - FR-09` gồm 10 biến (`baseUrl`, `studentId`, `signingSecret`, `jwtSecret`, `userIdsJson`, `userRolesJson`, `couponIdsJson`, ...), được đồng bộ tự động từ SQLite qua `fr09-db-manager.js seed --export-env`.
3. **Thực thi thực tế bằng Newman (`submission/tests/fr09/run-fr09-newman.js`):** Chạy trọn gói trên `http://localhost:3000` (Newman `6.2.3`): **93/93** requests mang `X-Student-Id: 23120352`, **178** pre-request scripts, **89** test scripts, **237/326** assertions PASS (`89` FAIL); tổng hợp **80 TCs** vào `results/fr09-testcases-results.json` đạt **45/80 PASS / 35 FAIL** (`apply-coupon`: `24/40 PASS / 16 FAIL`; `coupon-usage`: `21/40 PASS / 19 FAIL`; DB verify: `25/43 PASS / 18 FAIL`), 100% FAIL đều là lỗi thật của SUT (11 nhóm lỗi); CSDL sau cleanup sạch `0/80` users, `0/65` coupons, `0` usages.
4. **Cập nhật báo cáo & theo dõi:** Điền đầy đủ §4.4 trong `submission/Main-Report.md`, đánh dấu `ID 10` → `DONE` trong `submission/requirements-list.json` và cập nhật `submission/PROGRESS.md`.

---

### 13. Session 004 — Prompt 4

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 21:34 (UTC+07:00)
- **User prompt:**

```text
SESSION 4: tạo bug report cho API testing trên API FR-09: Mã Giảm Giá (Coupon)
```

- **The AI output:**

Đã lập hoàn chỉnh hồ sơ **Bug Reports cho API 2 (`FR-09`: Mã Giảm Giá — `POST /api/apply-coupon` & `POST /api/coupon-usage`)** dựa trên dữ liệu thực thi Newman (`submission/tests/fr09/results/fr09-testcases-results.json`) và đối chiếu trực tiếp mã nguồn SUT (`eshop-sut/backend/server.js`):

1. **Tạo `submission/issues/fr09-bugs.md`:** Tài liệu hóa đầy đủ **11 bugs thực tế độc lập (`BUG-FR09-01`–`BUG-FR09-11`)** bao phủ 100% **35/80 test cases FAIL** (`16/40` ở `POST /api/apply-coupon` và `19/40` ở `POST /api/coupon-usage`), trình bày theo chuẩn báo cáo lỗi (Severity/Priority, đặc tả vi phạm, nguồn phát hiện, bước tái hiện, Expected vs Actual trích từ JSON kết quả thực tế, Root Cause theo đúng số dòng trong `server.js` và Suggested Fix).
   - **4 bugs AI+Audit:** `BUG-FR09-01` (sai công thức `percent`), `BUG-FR09-03` (`final_amount` âm), `BUG-FR09-04` (thiếu `authenticateToken` / `C4`), `BUG-FR09-05` (IDOR & bypass `C5` qua `body.user_id`).
   - **3 bugs AI + Student-Extended mở rộng:** `BUG-FR09-02` (toán tử `>` thay vì `>=` kèm biên `0=0`), `BUG-FR09-09` (không validate `coupon_id` kèm ép kiểu ngầm `true`/`[1]`/`"1"`), `BUG-FR09-10` (không kiểm soát `C5` tuần tự & Race Condition TOCTOU 5/5 song song).
   - **4 bugs chỉ Student-Extended phát hiện (AI bỏ sót):** `BUG-FR09-06` (không chuẩn hóa `code`), `BUG-FR09-07` (sai thứ tự ưu tiên lỗi `C2` vs `C3`), `BUG-FR09-08` (Express crash `500` & lộ HTML Stack Trace khi Malformed JSON / `text/plain` / empty body), `BUG-FR09-11` (Orphaned JWT chèn bản ghi mồ côi).
2. **Đồng bộ báo cáo & theo dõi:** Cập nhật bảng tổng hợp 11 bugs vào `submission/Main-Report.md` (§7.2, giữ §7.3 cho `FR-17`) và cập nhật `submission/PROGRESS.md`.

---

### 14. Session 004 — Prompt 5

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 21:46 (UTC+07:00)
- **User prompt:**

```text
SESSION 4: 
- Tôi vừa bổ sung evidence chạy postman cho fr09 tại @[submission/evidences] hãy include nó vào report
- Tạo commit cho bộ Bug Report này
```

- **The AI output:**

Đã tích hợp đầy đủ 3 ảnh chụp bằng chứng chạy Postman GUI cho `FR-09` (`evidences/fr09-collection-postman.png`, `evidences/fr09-env-postman.png`, `evidences/fr09-result-postman.png`) vào `submission/Main-Report.md` (§4.4) và `submission/issues/fr09-bugs.md`, đồng bộ `submission/PROGRESS.md`, và tạo Git commit cho bộ Bug Report `FR-09` (11 bugs) kèm bằng chứng Postman GUI trong `submission/`.

---

### 15. Session 004 — Prompt 6

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 21:49 (UTC+07:00)
- **User prompt:**

```text
SESSION 4:
- Tương tự cũng bổ sung evidence này cho fr02 @[submission/evidences] và sau đó commit
```

- **The AI output:**

Đã nhúng trực tiếp đầy đủ 5 ảnh chụp bằng chứng chạy Postman GUI cho `FR-02` (`evidences/fr02-collection-postman.png`, `evidences/fr02-env-postman.png`, `evidences/postman-script.png`, `evidences/postman-payload.png`, `evidences/fr02-result-postman.png`) vào `submission/Main-Report.md` (§3.4.1) và cập nhật danh sách đầy đủ vào `submission/issues/fr02-bugs.md` đồng bộ với định dạng `FR-09`, sau đó tạo Git commit trong `submission/`.

---

### 16. Session 005 — Prompt 1 & 2

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 21:59–22:10 (UTC+07:00)
- **User prompt:**

```text
/plan 
SESSION 5: thực hiện API test trên API FR-17: Coupon management (CRUD)
Yêu cầu:
- Thiết kế đúng 35 test case cho mỗi API
GET /api/coupons
POST /api/admin/coupons
DELETE /api/admin/coupons/:id
- Đặc tả API: tại @[eshop-sut/api_specification.md] và @[eshop-sut/backend/server.js] 
- Nghiệp vụ
FR-17: Quản lý Mã Giảm Giá (Coupon CRUD)
Admin có thể Thêm / Xem / Xóa mã giảm giá.
Các trường bắt buộc: code (duy nhất), type (percent/fixed), discount_value (dương), expired_at, min_order_amount (>= 0), max_uses_per_user (>= 1).
 - Áp dụng các kỹ thuật: Domain partitioning, BVA; state transitions trên số lượt dùng; Security Testing - đảm bảo các yêu cầu bảo mật tại Security Requirements của README.md của eshop-sut; Schema phải khớp với đặc tả API tại api_specification.md 
 - Quan trọng đặc tả test data theo nguyên tắc mỗi testcase tự dựng dữ liệu nó cần, chạy độc lập, và dọn dẹp sau khi xong. 
 - Cách thức triển khai test data: không gửi từng request để tạo điều kiện, sử dụng script để tạo test data độc lập tại database

SESSION 5: Đồng ý với plan
Nhưng yêu cầu hãy gọi sub-agent sinh testcase độc lập cho từng API để tránh tràn context
```

- **The AI output:**

Đã lập Implementation Plan cho Bước 1 (`ID 11`) của `FR-17` và sau khi được duyệt đã khởi chạy song song **3 sub-agents độc lập** (mỗi sub-agent phụ trách 1 API) để thiết kế trọn bộ **105 test cases** (`35` cho `GET /api/coupons`, `35` cho `POST /api/admin/coupons`, `35` cho `DELETE /api/admin/coupons/:id`):
- Gộp và kiểm chứng `submission/tests/fr17/fr17-testdata.json` (105 TCs, 115 unique users, 67 unique seeded coupons, 28 `cleanupCouponCodes`, 24 usages, 0 trùng lặp, 0 vi phạm dữ liệu gốc SUT).
- Tạo `submission/tests/fr17/fr17-db-manager.js` thao tác trực tiếp SQLite (`seed`, `verify`, `cleanup`, `status`, `--export-env`) và chạy thử thành công toàn bộ vòng đời trên `eshop-sut/backend/database.sqlite` (`0/115` users, `0/95` coupons sau cleanup; bảo toàn `users=2/2`, `coupons=4/4`).
- Tạo đặc tả đầy đủ `submission/tests/fr17/fr17-testcases-spec.md` (105/105 TC IDs, sơ đồ Mermaid State Machine, JSON Schemas Draft-07).
- Cập nhật `submission/Main-Report.md` (§5.1), `submission/requirements-list.json` (`ID 11` → `DONE`) và `submission/PROGRESS.md` (Session 005).

---

### 17. Session 005 — Prompt 3

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 22:43 (UTC+07:00)
- **User prompt:**

```text
SESSION 5:
- Đồng ý với các testcase đã được sinh
- Bổ sung các testcase sau
1. API GET /api/coupons (5 test case bị bỏ sót)
Sai Auth Scheme (Authorization: Basic <valid_jwt> hoặc raw <valid_jwt> không có tiền tố Bearer) — Security (SEC-02)
Vì sao bị sót: Hiện chỉ test thiếu header (TC22) và Bearer rỗng (TC23), chưa test header có token hợp lệ nhưng sai prefix. Nếu middleware chỉ cắt chuỗi bằng split(' ')[1] mà không kiểm tra Bearer, request vẫn lọt qua xác thực.
JWT hợp lệ về chữ ký nhưng thuộc về tài khoản Admin đã bị xóa hoặc hạ quyền trong DB (Stale/Orphan Admin Token) — Security (SEC-02, SEC-03)
Vì sao bị sót: TC27 chỉ test role = 'user' đang tồn tại. Chưa test admin bị xóa khỏi bảng users hoặc đã đổi role = 'user' trong DB nhưng vẫn dùng JWT cũ còn hạn.
Biên ngay sau thời điểm hết hạn (expired_at = now - 1s) & cận trên discount_value cho loại fixed / số thập phân (999999999, 12.5) — BVA
Vì sao bị sót: TC05 mới test cận now + 60s (chưa hết hạn), TC04 test năm 2020 rất xa; còn TC08 chỉ test cận trên 100 cho percent, chưa có cận trên cho fixed.
Cận trên độ dài code (ví dụ 255 ký tự) & ký tự Unicode/tiếng Việt có dấu ("GIẢM_50%_TẾT") — Domain Partitioning & BVA
Vì sao bị sót: TC11 chỉ test cận dưới code 1 ký tự ("G"), bỏ sót cận trên độ dài chuỗi và kiểm tra encoding UTF-8 trong JSON trả về.
Security/Cache Headers & HTTP Method không hợp lệ (PUT /api/coupons hoặc kiểm tra Cache-Control: no-store, X-Content-Type-Options: nosniff) — Security (SEC-07) & Protocol
Vì sao bị sót: Nhóm Schema/Protocol (TC31–TC35) chỉ kiểm tra Content-Type: application/json, chưa kiểm tra việc chống cache dữ liệu admin và phản hồi khi gọi sai HTTP method.
2. API POST /api/admin/coupons (5 test case bị bỏ sót)
Thiếu riêng lẻ các trường bắt buộc còn lại (discount_value, expired_at, min_order_amount, max_uses_per_user) hoặc truyền null — Domain Partitioning
Vì sao bị sót: Hiện chỉ test thiếu code (TC03), thiếu type (TC07) và body rỗng {} (TC35). Đặc biệt khi thiếu hoặc truyền max_uses_per_user: null, server.js tự ép thành 1 (max_uses_per_user || 1) thay vì trả 400.
BVA âm & số thập phân cho max_uses_per_user (-1 và 1.5) — BVA & Type Safety
Vì sao bị sót: TC16 chỉ test max_uses_per_user = 0 (chạm bẫy falsy 0 || 1). Chưa test -1 (là giá trị truthy trong JS nên bị ghi thẳng -1 vào SQLite!) và 1.5 (không phải số nguyên >= 1).
code chỉ gồm khoảng trắng ("   ") & trùng code khác hoa/thường hoặc có khoảng trắng thừa ("fr17_dup" vs "FR17_DUP", " CODE ") — Domain Partitioning / Normalization
Vì sao bị sót: TC04 chỉ test chuỗi rỗng "", còn TC19–TC21 chỉ test trùng chính xác ký tự; chưa kiểm tra chuẩn hóa trim/case-insensitive (SQLite UNIQUE mặc định phân biệt hoa/thường).
Cận trên độ dài code cực lớn (ví dụ 10.000 ký tự — Payload/DoS) & type viết hoa sai quy chuẩn ("PERCENT", "Fixed") — BVA & Security
Vì sao bị sót: TC06 chỉ test "cashback", chưa test case-sensitivity của enum type và chưa có test giới hạn kích thước trường code.
Malformed JSON / sai Content-Type (text/plain) và JWT edge cases (alg: none, Bearer rỗng) — Protocol & Security (SEC-01, SEC-02)
Vì sao bị sót: Khác với GET/DELETE, bộ POST thiếu alg: none và Bearer rỗng; đồng thời chưa test gửi JSON hỏng cú pháp ({"code":) hoặc sai Content-Type (dễ khiến Express trả HTML lỗi 500 thay vì JSON 400).
3. API DELETE /api/admin/coupons/:id (5 test case bị bỏ sót)
Kiểm tra dữ liệu mồ côi (Orphaned Records) trong bảng coupon_usage sau khi xóa coupon đã được sử dụng — State Transition & DB Integrity
Vì sao bị sót: TC14–TC18 xóa coupon đang có bản ghi coupon_usage nhưng dbPostCheck chỉ kiểm tra coupons (couponExists: false), chưa kiểm tra các dòng coupon_usage tương ứng có bị bỏ lại mồ côi hay được dọn sạch (SQLite mặc định tắt FOREIGN KEY cascade).
Double-DELETE thực sự trên cùng một ID vừa tồn tại (Active -> Deleted -> Delete Again) — State Transition / Idempotency
Vì sao bị sót: TC20 chỉ gọi DELETE 1 lần vào ID giả 888888 chưa từng tồn tại, chưa kiểm tra chuỗi xóa thật 2 lần liên tiếp trên cùng coupon vừa seed (lần 1: 200 OK, lần 2: kỳ vọng 404 Not Found — sẽ phơi bày trực tiếp lỗi SUT trả 200 cả 2 lần).
BVA giá trị số đặc biệt trên :id (INT64_MAX+1 / 99999999999999999999, 1e2, NaN, Infinity) — BVA
Vì sao bị sót: Mới test 0, -1, "abc", "1.5", 2147483647; chưa test số vượt giới hạn 64-bit hoặc ký pháp khoa học dễ vượt qua kiểm tra isNaN/ép kiểu số.
Truyền code thay vì id vào path parameter (DELETE /api/admin/coupons/<COUPON_CODE>) — Domain Partitioning / Parameter Confusion
Vì sao bị sót: Chưa kiểm tra trường hợp client nhầm lẫn truyền mã code của một coupon đang tồn tại thay vì numeric id (kỳ vọng 400 Bad Request và coupon vẫn còn nguyên trong DB).
Thiếu path parameter :id (DELETE /api/admin/coupons/) & xóa bằng JWT của Admin đã bị xóa khỏi DB / sai Auth scheme (Basic) — Protocol & Security (SEC-02)
Vì sao bị sót: Chưa kiểm tra phản hồi khi thiếu :id (tránh trả HTML 404 mặc định của Express thay vì JSON) và chưa kiểm tra hành vi phá hủy dữ liệu khi dùng token admin đã bị thu hồi/xóa khỏi DB.
```

- **The AI output:**

Đã ghi nhận kết quả **Human Audit (`ID 12`)** (`105/105 VALID`) và bổ sung hoàn chỉnh **15 test cases sinh viên tự thiết kế (5/API — `ID 13`)** cho **API 3 (`FR-17`)**, nâng tổng bộ test lên **120 test cases độc lập** (`40` `GET /api/coupons`, `40` `POST /api/admin/coupons`, `40` `DELETE /api/admin/coupons/:id`):
- Cập nhật `submission/tests/fr17/fr17-testdata.json` (120 TCs: `FR17-GET-TC36..40`, `FR17-POST-TC36..40`, `FR17-DEL-TC36..40`; 131 unique users, 79 seeded coupons + 44 `cleanupCouponCodes`, 26 usages, 0 trùng lặp, 0 vi phạm dữ liệu gốc).
- Nâng cấp `submission/tests/fr17/fr17-db-manager.js` bổ sung hậu kiểm `usageCountByUser` và đếm `coupon_usage` mồ côi trong `status`; xác thực thực tế vòng đời `seed` → `status` → `verify` → `cleanup` → `status` trên SQLite sạch `0/131` users, `0/123` coupons, `0` usages (bảo toàn `2/2` users & `4/4` coupons gốc).
- Bổ sung §8 (Human Audit `ID 12`) và §9 (15 Extended TCs + phân tích *Why AI Missed Them* `ID 13`) vào `submission/tests/fr17/fr17-testcases-spec.md`; cập nhật `submission/Main-Report.md` (§5.2, §5.3), `submission/requirements-list.json` (`ID 12`, `ID 13` → `DONE`) và `submission/PROGRESS.md`.

---

### 18. Session 005 — Prompt 3

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 22:50 (UTC+07:00)
- **User prompt:**

```text
/plan 
SESSION 4: thực hiện API testing trên API test trên API FR-17: Coupon management (CRUD)
Yêu cầu:
- Tạo collection cho tính năng API test trên API FR-17: Coupon management (CRUD)
- Testcase được mô tả tại 
- Đầu ra là 1 file .json mô tả collection và 1 file .json mô tả environment đặt tại @[submission/tests/fr17] 
- Cấu trúc: tạo 1 collection mới vơi tên FR-09: Discount coupons, bên trong chứa danh sách các testcase.  .Mỗi request phải thực hiện
  - Pre-request Script: chạy trước khi gửi (tạo dữ liệu, set biến, ký request).
  - Post-response (Tests): chạy sau khi nhận response, dùng pm.test() và pm.expect() để assert.
- Sử dụng subagent để sinh collection cho từng API
```

- **The AI output:**

Đã lập kế hoạch (được người dùng phê duyệt tên chuẩn `FR-17: Coupon management (CRUD)`) và điều phối **3 subagent độc lập song song** để sinh Postman Collection và Environment cho **FR-17: Coupon management (CRUD)** tại `submission/tests/fr17/`:
- Tạo helper dùng chung `submission/tests/fr17/postman/fr17-postman-common.js`, 3 generator riêng theo từng API (`gen-get-coupons.js`, `gen-create-coupon.js`, `gen-delete-coupon.js`) kèm 3 phần trung gian (`part-get-coupons.json`, `part-create-coupon.json`, `part-delete-coupon.json`), và assembler `submission/tests/fr17/generate-fr17-postman.js`.
- Sinh `submission/tests/fr17/FR17-Coupon-Management.postman_collection.json` (Postman v2.1.0, tên `FR-17: Coupon management (CRUD)`): gồm **3 thư mục API × 5 nhóm kỹ thuật** với **141 requests** (`43` GET + `52` POST + `46` DELETE) bao phủ đủ **120/120 TCs** (`FR17-GET-TC01..40`, `FR17-POST-TC01..40`, `FR17-DEL-TC01..40`). **141/141 requests** có đầy đủ Pre-request Script (giải mã `$COUPON_ID:`, ký JWT cho cả 12 `auth.mode`, gắn `X-Student-Id: 23120352` và ký HMAC-SHA256 `X-Request-Signature`) và Post-response Tests (`pm.test()`, `pm.expect()`, `Ajv` JSON Schema Draft-07), `0` lỗi cú pháp.
- Sinh `submission/tests/fr17/EShop-Local-FR17.postman_environment.json` (tên `EShop Local - FR-17`) và kiểm chứng thực tế tích hợp `fr17-db-manager.js seed --export-env` (`131` users, `79` coupons) → `cleanup` → `status` (`0/131` users, `0/123` coupons, `0` usages; dữ liệu gốc SUT `2/2`, `4/4` nguyên vẹn).

---

### 19. Session 005 — Prompt 4

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 22:57 (UTC+07:00)
- **User prompt:**

```text
SESSION 5:
- Chỉnh sửa lại kết quả đầu ra vừa rồi sao cho nhất quán với @[submission/tests/fr02] 
```

- **The AI output:**

Đã chuẩn hóa lại toàn bộ cấu trúc thư mục, collection và environment của `FR-17` để nhất quán hoàn toàn với `submission/tests/fr02`:
- Đưa 2 file đầu ra sạch vào `submission/tests/fr17/postman/`: `FR17-Coupon-Management.postman_collection.json` và `EShop-Local.postman_environment.json` (`name: "EShop Local - FR-17"`, bổ sung `lastRequestId`/`lastRequestTimestamp`/`lastRequestSignature`, `_postman_exported_using: "Postman/11.0.0"`); dời toàn bộ script sinh vào `submission/tests/fr17/scripts/` và dọn các file trung gian `part-*.json`.
- Chuẩn hóa Collection giống `FR02`: khóa cấp gốc `["info", "event", "item"]`, bổ sung Collection-level Pre-request Script gắn `X-Student-Id`, `X-Request-Id`, `X-Request-Timestamp`, `X-Request-Signature`; per-request Pre-request Script gắn thêm `X-TC-Id`, `X-TC-Signature`; đánh số thư mục `01 - GET /api/coupons`, `02 - POST /api/admin/coupons`, `03 - DELETE /api/admin/coupons/:id` và các sub-folder `01 - Domain Partitioning & BVA (TC01-TC12)`..`05 - Extended Cases - Student Designed (TC36-TC40)`.
- Kiểm chứng lại 141/141 requests (120/120 TCs), `0` lỗi cú pháp, và chạy thành công `fr17-db-manager.js seed --export-env submission/tests/fr17/postman/EShop-Local.postman_environment.json` → `cleanup` → `status`.

---

### 20. Session 005 — Prompt 5

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 23:06 (UTC+07:00)
- **User prompt:**

```text
SESSION 5:
- Tạo commit
- tạo run-fr17-newman.js và chạy thực tế toàn bộ 141 requests qua Newman trên http://localhost:3000 (hoàn tất ID 14 & điền Main-Report.md §5.4)
```

- **The AI output:**

Đã tạo commit `55b99df` cho bộ Postman Collection, Environment và 3 ảnh bằng chứng Postman GUI, sau đó xây dựng `submission/tests/fr17/run-fr17-newman.js` và chạy thực tế toàn bộ **141 requests** (120 TCs) qua Newman (`6.2.3`) trên `http://localhost:3000`:
- Nâng cấp `submission/tests/fr17/fr17-db-manager.js` chuẩn hóa kiểm tra hậu điều kiện DB cho cả 79 TCs có `dbPostCheck` (bao gồm `noNullCodeInserted` và `usageCountByUser` phát hiện bản ghi mồ côi `coupon_usage`).
- Kết quả chạy thực tế (`submission/tests/fr17/results/fr17-newman-raw.json`, `submission/tests/fr17/results/fr17-testcases-results.json`): **141/141 requests** mang `X-Student-Id: 23120352` (`0` req errors), **282** pre-request scripts, **141** test scripts, **290/408 assertions PASS** (`118` FAIL), **75/120 TCs PASS | 45 FAIL** (`GET`: `36/40`, `POST`: `15/40`, `DELETE`: `24/40`; DB verify: `57/79 PASS / 22 FAIL`); 100% FAIL là lỗi thật của SUT (9 nhóm lỗi); sau `cleanup` DB sạch `0/131` users, `0/123` coupons, `0` usages (bảo toàn `2/2`, `4/4`).
- Cập nhật đầy đủ `submission/Main-Report.md` §5.4 (kèm 3 ảnh bằng chứng Postman GUI), đánh dấu `ID 14` → `DONE` trong `submission/requirements-list.json` và cập nhật `submission/PROGRESS.md`.

---

### 21. Session 005 — Prompt 6

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 23:11 (UTC+07:00)
- **User prompt:**

```text
SESSION 5:
tạo commit cho kết quả chạy Newman + §5.4 rồi tổng hợp Bug Reports cho FR-17 (ID 15) (submission/issues/fr17-bugs.md & Main-Report.md §7.3)
```

- **The AI output:**

1. Đã tạo commit `6576790` (`HW06 Session 005: execute FR-17 Newman suite and update Main-Report §5.4 (ID 14)`) lưu kết quả chạy Newman (`141/141 requests`, `75/120 PASS / 45 FAIL`) và `submission/Main-Report.md` §5.4.
2. Đã tổng hợp hồ sơ **9 Bug Reports thực tế** (`BUG-FR17-01`–`BUG-FR17-09`, bao phủ 100% **45/120 TCs FAIL**) tại `submission/issues/fr17-bugs.md` kèm bước tái hiện, Expected vs Actual, trích dẫn root cause tại `eshop-sut/backend/server.js` & `database.js` và đề xuất sửa lỗi (gồm 1 bug AI+Audit, 3 bugs AI+Student-Extended mở rộng và **5 bugs chỉ Student-Extended phát hiện mà AI bỏ sót**).
3. Đã điền hoàn chỉnh `submission/Main-Report.md` §7.3 (kèm bảng tổng kết **26 bugs** trên cả 3 API `FR-02`, `FR-09`, `FR-17`), cập nhật `submission/requirements-list.json` (`ID 15` evidence) và `submission/PROGRESS.md`.

---

### 22. Session 005 — Prompt 7

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 23:16 (UTC+07:00)
- **User prompt:**

```text
SESSION 5: tạo commit và kết thúc session
```

- **The AI output:**

Đã ghi nhật ký cuối phiên vào `submission/AI-Audit-Report.md` & `submission/PROGRESS.md`, tạo commit chốt **FR-17 Bug Reports (`ID 15`) & Session 005 wrap-up (`ID 23`)**, xác nhận `git status` sạch và tổng kết toàn bộ kết quả đạt được trong Session 005.

---

### 23. Session 006 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Hydrogen)
- **Date and time:** 2026-12-08 23:18 (UTC+07:00)
- **User prompt:**

```text
SESSION 6: tạo issue tại GitHub
- Yêu cầu:
 - Dựa vào danh sách issue của fr02, fr09, fr17 tại @[/home/le-nguyen-quoc-thai/src/school/testing/homework/hw06/submission/issues] 
 - Sử dụng tool gh để tạo github issue tại https://github.com/quocthaiLN/software-testing-hw06/issues
gh version 2.46.0 (2025-12-13 Ubuntu 2.46.0-4)
https://github.com/cli/cli/releases/tag/v2.46.0
```

- **The AI output:**

Đã kiểm tra thư mục `submission/issues/` (gồm 3 file `fr02-bugs.md`, `fr09-bugs.md`, `fr17-bugs.md`) và kiểm tra trạng thái xác thực qua `gh auth status`. Do `gh` CLI chưa đăng nhập vào GitHub (`You are not logged into any GitHub hosts`), đã hướng dẫn sinh viên chạy `gh auth login` trong terminal trước khi tiến hành tạo hàng loạt GitHub Issues lên `quocthaiLN/software-testing-hw06`.

---

### 24. Session 006 — Prompt 2

- **Name of the AI tool:** Google Antigravity (Gemini 4 Hydrogen)
- **Date and time:** 2026-12-08 23:20 (UTC+07:00)
- **User prompt:**

```text
SESSION 6: đã login thành công
```

- **The AI output:**

Đã xác nhận đăng nhập thành công (`gh auth status`: tài khoản `quocthaiLN`, scopes `repo`) và kiểm tra repository `quocthaiLN/software-testing-hw06` chưa có issue trùng lặp (`0` issues), sau đó phân tích tự động từng mục `### ` trong 3 file báo cáo lỗi và tạo thành công toàn bộ **26 GitHub Issues (`#1`–`#26`)** qua `gh issue create`:
- **FR-02** (`submission/issues/fr02-bugs.md`): 6 issues (`#1` `[BUG-FR02-01]` – `#6` `[BUG-FR02-06]`).
- **FR-09** (`submission/issues/fr09-bugs.md`): 11 issues (`#7` `[BUG-FR09-01]` – `#17` `[BUG-FR09-11]`).
- **FR-17** (`submission/issues/fr17-bugs.md`): 9 issues (`#18` `[BUG-FR17-01]` – `#26` `[BUG-FR17-09]`).

---

### 25. Session 006 — Prompt 3

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-08 23:23 (UTC+07:00)
- **User prompt:**

```text
SESSION 6: cập nhật báo cáo về github issue
- Bổ sung báo cáo, ai audit về github issue
- Sau đó tạo commit
```

- **The AI output:**

Đã đồng bộ đầy đủ đường dẫn **26 GitHub Issues (`#1`–`#26`)** và ảnh chụp bằng chứng vào toàn bộ hệ thống báo cáo, nhật ký và tạo Git commit cho Session 006:
1. **Cập nhật báo cáo chính & hồ sơ lỗi (`ID 15`):** Gắn link trực tiếp `#1`–`#26` vào `submission/Main-Report.md` (§7.1–§7.3) và `submission/issues/{fr02,fr09,fr17}-bugs.md`; bổ sung mục **§7.4 Bằng chứng GitHub Issues** kèm nhúng 2 ảnh chụp [`evidences/github-issue-overview.png`](evidences/github-issue-overview.png) và [`evidences/github-issue-BUG-FR17-01.png`](evidences/github-issue-BUG-FR17-01.png).
2. **Cập nhật theo dõi & nhật ký AI (`ID 15`, `ID 23`):** Đánh dấu `ID 15` → `DONE` trong `submission/requirements-list.json`, ghi đầy đủ các prompt/output của Session 006 vào `submission/AI-Audit-Report.md` và cập nhật `submission/PROGRESS.md`.
3. **Git Commit (`ID 25`):** Stage toàn bộ file đã cập nhật cùng 2 ảnh chụp bằng chứng GitHub Issues và tạo commit trong `submission/`.

---

### 26. Session 007 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-09 08:25 (UTC+07:00)
- **User prompt:**

```text
SESSION 7:
Thực hiện yêu cầu:
 - The X-Student-Id: {StudentID} header, evidenced by a console screenshot
from your pre-request script.
 - The Newman run output, whose hostname matches your deployment
( localhost / 127.0.0.1 is accepted).
 - ID16
---
Đoạn này sẽ do tôi tự làm hãy hướng dẫn tôi thực hiện 2 ý này
```

- **The AI output:**

Đã kiểm tra cấu trúc Postman Collection (`X-Student-Id: 23120352` đã được gắn tự động trong Pre-request Script) và các script chạy Newman trong `submission/tests/` (`run-fr02-newman.js`, `run-fr09-newman.js`, `run-fr17-newman.js`), sau đó cung cấp hướng dẫn chi tiết từng bước để sinh viên tự thực hiện và chụp ảnh bằng chứng cho 2 yêu cầu của `ID 16`:
1. Mở Postman Console (`Ctrl + Alt + C`), chạy request với Environment cục bộ và chụp ảnh Console hiển thị log Pre-request Script cùng Request Headers chứa `X-Student-Id: 23120352`.
2. Khởi động SUT trên `localhost` / `127.0.0.1`, chạy Newman CLI/script cho các FR và chụp ảnh terminal thể hiện rõ lệnh chạy, hostname deployment và bảng tổng kết Newman.

---

### 27. Session 007 — Prompt 2

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-09 08:37 (UTC+07:00)
- **User prompt:**

```text
SESSION 7: đã hoàn tất ảnh chụp tại @[submission/evidences] , hãy include các ảnh này vào báo cáo @[submission/Main-Report.md] 
```

- **The AI output:**

Đã kiểm tra 5 ảnh chụp mới thêm trong `submission/evidences/` (`console-x-student-id.png`, `newman-cmd-&-host-info.png`, `newman-run-output-1.png`, `newman-run-output-2.png`, `newman-run-output-3.png`) và nhúng đầy đủ vào mục **§6.3 Bằng chứng Anti-AI-Cheat (ID 16)** trong `submission/Main-Report.md`.

---

### 28. Session 007 — Prompt 3

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-09 08:38 (UTC+07:00)
- **User prompt:**

```text
SESSION 7: kết thúc session và cập nhật các docs @[submission/requirements-list.json] , @[submission/AI-Audit-Report.md] 
```

- **The AI output:**

Đã hoàn tất cập nhật tài liệu kết thúc Session 007:
1. Đánh dấu `ID 16` (Bằng chứng Anti-AI-Cheat: Header `X-Student-Id` và Newman hostname) → `DONE` kèm danh sách 5 ảnh bằng chứng và dẫn chiếu `submission/Main-Report.md §6.3` trong `submission/requirements-list.json`.
2. Ghi nhận đầy đủ 3 lượt prompt/output của Session 007 (mục `#26`–`#28`) vào `submission/AI-Audit-Report.md`.

---

### 29. Session 008 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Hydrogen Medium)
- **Date and time:** 2026-12-09 08:42 (UTC+07:00)
- **User prompt:**

```text
SESSION 8:
- Thực hiện yêu cầu: List the Postman features you used in your report
- Cập nhật @[submission/Main-Report.md] 
- Sau đó tạo commit và kết thúc session
```

- **The AI output:**

Đã kiểm tra trực tiếp 3 Postman Collections (`FR-02`, `FR-09`, `FR-17`) và 3 Postman Environments trong `submission/tests/`, sau đó:
1. Cập nhật mục **§6.2 Danh sách tính năng Postman đã sử dụng (ID 17)** trong `submission/Main-Report.md` với bảng 11 nhóm tính năng Postman & Newman đã sử dụng thực tế kèm minh chứng file và số liệu (275 request items, 550 lần thực thi Pre-request Script, 827 assertions, `Ajv` Draft-07, `pm.sendRequest`, `CryptoJS`, Collection Runner GUI, Postman Console, Newman CLI).
2. Cập nhật `ID 17` → `DONE` trong `submission/requirements-list.json`, bổ sung nhật ký Session 008 vào `submission/PROGRESS.md` và `submission/AI-Audit-Report.md`, sau đó tạo Git commit kết thúc Session 008.

---

### 30. Session 009 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon Medium)
- **Date and time:** 2026-12-09 10:06 (UTC+07:00)
- **User prompt:**

```text
SESSION 9: tích hợp CI/CD bằng GitHub Actions
Yêu cầu:
- Requirement id: 18
- Viết file api-test.yaml tại .github/workflows/
- Sử dụng submodule để lấy mã nguồn của eshop-sut phục vụ cho việc dựng backend. Link github của submodule tại https://github.com/ttbhanh/eshop-sut

Yêu cầu gốc:
Integrate into CI/CD. Add your API test cases to a CI/CD pipeline for the
SUT (for example, run Newman in GitHub Actions in your repository), and
write a short CI/CD report describing the pipeline configuration and the two
runs below, with screenshots and links. Provide two sample commits: one
whose pipeline run shows all API test cases passing, and another whose
pipeline run shows one test case failing
```

- **The AI output:**

Đã hoàn tất tích hợp CI/CD GitHub Actions + Newman (`ID 18`):
1. Thêm Git submodule `eshop-sut` (`https://github.com/ttbhanh/eshop-sut.git`, commit `85af3ba`) vào `submission/eshop-sut` và cập nhật `tests/{fr02,fr09,fr17}/*-db-manager.js` để phân giải linh hoạt đường dẫn `eshop-sut` trên cả môi trường cục bộ và GitHub Actions.
2. Xây dựng bộ CI Regression Suite (`submission/tests/ci/{build-ci-suite.js,prepare-ci-env.js,EShop-CI-Regression.postman_collection.json}`) gồm 30 test cases thực tế từ cả 3 API (`FR-02`, `FR-09`, `FR-17`, 100% gắn header `X-Student-Id: 23120352`) và viết workflow `submission/.github/workflows/api-test.yaml`.
3. Thực thi thực tế 2 sample commits trên GitHub Actions:
   - **Sample Commit 1 (`d988511`):** Run `#1` (`48219063107`) — **SUCCESS** (`30/30 TCs PASS`, `84/84` assertions PASS, `0` failed).
   - **Sample Commit 2 (`5f111f8`):** Run `#2` (`48219159832`) — **FAILURE** (`30/31 TCs PASS`, đúng **1 TC FAIL**: `FR17-GET-TC27` / `BUG-FR17-01` Issue `#18`, `2` assertions failed, exit code `1`).
4. Thu thập 5 ảnh chụp bằng chứng (`submission/evidences/cicd-*.png` gồm tổng quan Actions, Run #1 Pass, Run #2 Fail và 2 Newman HTML Dashboards), hoàn thiện báo cáo CI/CD tại `submission/Main-Report.md` §8, đánh dấu `ID 18` → `DONE` trong `submission/requirements-list.json`, cập nhật `submission/PROGRESS.md` và khôi phục baseline xanh trên nhánh `main`.

---

### 31. Session 010 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon Medium)
- **Date and time:** 2026-12-09 10:20 (UTC+07:00)
- **User prompt:**

```text
SESSION 9: 
- Tổng hợp toàn bộ test cases của cả 3 API (trạng thái audit, bản sửa, các case mở rộng, kết quả thực thi) và bảng Test Summary vào file Excel, đồng thời đưa bảng tóm tắt vào Markdown.
- File Excel (.xlsx) chứa chi tiết test cases & test summary, cùng các bảng tổng hợp tương ứng trong Main-Report.md và README.md.
- Bổ sung Newman / HTML report còn bỏ sót ở yêu cầu
```
4. Execute. Run the test cases with Postman + Newman (or Karate /
RestAssured). Every request must carry the header X-Student-Id: {StudentID}
(for example, via a pre-request script). Produce the Newman / HTML
report.
```
```

- **The AI output:**

Đã hoàn tất yêu cầu **ID 19** (bảng Excel Test Cases & Test Summary + bảng tổng hợp Markdown) và bổ sung đầy đủ **3 báo cáo Newman HTML (`htmlextra`)** còn thiếu ở Bước 4:
1. **Bổ sung Newman HTML Reports (`htmlextra`) cho cả 3 API:**
   - Cập nhật `tests/fr02/run-fr02-newman.js`, `tests/fr09/run-fr09-newman.js`, `tests/fr17/run-fr17-newman.js` bật reporter `htmlextra` và chạy thực tế trên SUT cục bộ `http://localhost:3000`:
     - `submission/tests/fr02/results/fr02-newman-report.html` (`1.1 MB`, `49/49` requests có `X-Student-Id: 23120352`, `84/93` assertions PASS, `28/40` PASS / `12` FAIL).
     - `submission/tests/fr09/results/fr09-newman-report.html` (`2.3 MB`, `93/93` requests có `X-Student-Id: 23120352`, `237/326` assertions PASS, `45/80` PASS / `35` FAIL).
     - `submission/tests/fr17/results/fr17-newman-report.html` (`4.2 MB`, `141/141` requests có `X-Student-Id: 23120352`, `290/408` assertions PASS, `75/120` PASS / `45` FAIL).
2. **Xuất file Excel `submission/EShop-API-Test-Cases-and-Summary.xlsx` (`57 KB`):**
   - Tạo script `submission/tests/generate-excel-report.js` tổng hợp tự động 5 sheets có công thức Excel (`COUNTIF`/`COUNTIFS`/`SUM`): `Test Summary`, `FR-02 Test Cases` (40 TCs), `FR-09 Test Cases` (80 TCs), `FR-17 Test Cases` (120 TCs) và `Bug Summary` (26 bugs `#1`–`#26`).
   - Khớp 100% số liệu thực thi: **240 TCs** (`210` AI [206 `VALID`, 4 `INCOMPLETE` đã sửa, 0 `INVALID`] + `30` Student-Extended), **283/283** requests có `X-Student-Id: 23120352`, **611/827** assertions PASS, **148/240 PASS (61.7%) / 92/240 FAIL (38.3%)**, **26 bugs thực tế** (`11` bugs chỉ Student-Extended phát hiện).
3. **Cập nhật Markdown & hồ sơ theo dõi:**
   - Hoàn thiện bảng Test Summary tại `submission/Main-Report.md` §6.1 và `submission/README.md` §1; bổ sung liên kết 3 báo cáo Newman HTML vào `Main-Report.md` (§3.4.1, §4.4, §5.4, §6.2, §6.3) và `README.md` §2.
   - Đánh dấu `ID 19` → `DONE`, `ID 28` → `IN PROGRESS` trong `submission/requirements-list.json`, cập nhật `submission/PROGRESS.md` (`Session 010`) và tạo Git commit đẩy lên `main`.

---

### 32. Session 010 — Prompt 2

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon Medium)
- **Date and time:** 2026-12-09 10:46 (UTC+07:00)
- **User prompt:**

```text
SESSION 9:
- Tôi đã bổ sung @[submission/evidences/AI-driven API Test Generator.png] và @[submission/AI-Critique-Report.md] 
- Hãy bổ sung vào báo cáo, cập nhật tài liệu liên quan và tại commit
```

- **The AI output:**

Đã tích hợp đầy đủ sơ đồ tự vẽ **AI-driven API Test Generator (`ID 20`)** và **AI Critique (`ID 24`)** vào báo cáo, hoàn thiện mã giả tương ứng và đồng bộ toàn bộ tài liệu theo dõi:
1. **Thiết kế AI-driven API Test Generator (`ID 20` → `DONE`):**
   - Nhúng sơ đồ tự vẽ `submission/evidences/AI-driven API Test Generator.png` vào `submission/Main-Report.md` §9.1 kèm thuyết minh chi tiết 5 giai đoạn Human-in-the-Loop.
   - Viết file mã giả độc lập `submission/ai-api-test-generator-pseudocode.py` bám sát đúng 5 giai đoạn trong sơ đồ tự vẽ và đưa bản tóm lược vào `submission/Main-Report.md` §9.2.
   - Bổ sung liên kết vào bảng Key Artifacts của `submission/README.md`.
2. **AI Critique (`ID 24`):**
   - Kiểm đếm độ dài đoạn văn tại `submission/AI-Critique-Report.md` đạt **250 từ** (đúng khung quy định 200–300 từ) và đồng bộ nguyên văn vào `submission/Main-Report.md` §10.1.
3. **Cập nhật theo dõi & Git Commit:**
   - Cập nhật `submission/requirements-list.json` (`ID 20` → `DONE`; `ID 23`, `ID 24` cập nhật evidence mới nhất), `submission/PROGRESS.md` (`Session 010`), `submission/AI-Audit-Report.md` (`#32`) và tạo Git commit đẩy lên `main`.

---

### 33. Session 011 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-09 10:53 (UTC+07:00)
- **User prompt:**

```text
SESSION 9:
- Tổng kết bài nộp và trước khi chuẩn bị skill và video thuyết minh
- Yêu cầu
 - Hoàn tất @[/home/le-nguyen-quoc-thai/src/school/testing/homework/hw06/submission/AI-Audit-Report.md] , @[submission/AI-Critique-Report.md] , @[submission/git-log.txt] , @[/home/le-nguyen-quoc-thai/src/school/testing/homework/hw06/submission/Main-Report.md] , @[/home/le-nguyen-quoc-thai/src/school/testing/homework/hw06/submission/README.md] 
 - Chuẩn bị sẵn vị trí cho skill và video thuyết minh
```

- **The AI output:**

Đã hoàn tất tổng kết toàn bộ 5 tài liệu nộp bài chính và chuẩn bị sẵn vị trí cho hạng mục Agent Skill + Video thuyết minh (`ID 21`):
1. **`submission/Main-Report.md`:** Hoàn thiện §1.2 (xác nhận không trùng lặp bộ 3 API trong nhóm), §9.3 (vị trí chuẩn bị sẵn cho Agent Skill `skills/` và link YouTube Demo), §11.1 (bảng tự chấm điểm §15 `30 + 30 + 30 + 8* = 98*/100` trước khi bổ sung `ID 21`), và §11.2 (tổng kết & đối chiếu danh mục Deliverables §14).
2. **`submission/README.md`:** Bổ sung liên kết `skills/` và `git-log.txt` trong §2 Key Artifacts, hoàn thiện bảng tự đánh giá §3 (`30 + 30 + 30 + 8* = 98*/100`) và thêm mục §4 chuẩn bị sẵn vị trí cho Agent Skill & Video Demo YouTube.
3. **`submission/skills/README.md`:** Khởi tạo thư mục `submission/skills/` cùng khung tài liệu hướng dẫn cấu trúc `api-test-generator/SKILL.md` và slot link YouTube thuyết minh.
4. **`submission/AI-Critique-Report.md`:** Bổ sung thông tin metadata (Public GitHub Repo, xác nhận độ dài **250 từ** nằm đúng khung 200–300 từ), giữ nguyên 100% nội dung đoạn phê bình của sinh viên.
5. **`submission/AI-Audit-Report.md`:** Hoàn thiện bảng thông tin đầu trang (giữ nguyên tuyên bố bắt buộc `I use AI tools for the following tasks,`) và ghi nhận nguyên văn prompt `#33`.
6. **`submission/git-log.txt`:** Trích xuất đầy đủ lịch sử commit bằng `git log --graph --all --stat > git-log.txt`, cập nhật `submission/requirements-list.json` (`ID 25`, `ID 27`, `ID 28` → `DONE`), `submission/PROGRESS.md` (`Session 011`), tạo commit và đẩy lên `main`.



---

### 34. Session 012 — Prompt 1

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-09 11:45 (UTC+07:00)
- **User prompt:**

```text
/grill-me /plan 
SESSION 10: tạo skill theo yêu cầu
Cấu trúc skill:
- SKILL.md: gồm 3 phần
 - Metadata: name + description
 - Details: 
  - Overview
  - When to use
  - Workflow:
   - API specification collecting in details from spec, source code, ui
   - Usecase specification collecting in details from spec, source code, ui
   - Testcase design
    - Apply Domain partitioning, BVA on input, output (create bva.md and domain.md as skills guide to apply techniques)
    - Think over about Security Requirements and dedrive security testcase
    - Include schema testcase
   - Data driven (template @[submission/tests/fr17/fr17-db-manager.js] , @[submission/tests/fr17/fr17-testdata.json]  )
    - Specific test data follow principals: inject test data to database directly, independent to other testcase, clean server status after test
    - Do not create HTTP request to backend in order to create testcase scenarios.
   - Require human in process: require user to review testcase and point out illogical testcase, derive edge testcase
   - If human accept, go to next step: create collections and variables (template @[submission/tests/fr17/postman/FR17-Coupon-Management.postman_collection.json] and @[submission/tests/fr17/postman/EShop-Local.postman_environment.json]  )
   - Implement test via Newman, generate automation script @[submission/tests/fr17/run-fr17-newman.js] 
   - Generate bug report (template @[submission/issues/fr17-bugs.md] )
```

- **The AI output:**

Đã phỏng vấn từng nhánh thiết kế (`/grill-me`), lập kế hoạch chi tiết (`implementation_plan.md`) và sau khi người dùng phê duyệt đã triển khai hoàn chỉnh Agent Skill `api-test-generator` tại `submission/skills/api-test-generator/` (gắn symlink tại `.agents/skills/api-test-generator`):
- `SKILL.md`: cấu trúc chuẩn 3 phần (YAML frontmatter `name` + `description`, `Overview` + `When to Use` + bảng cấu hình tham số hóa, và `Workflow` 8 bước kèm Human-in-the-Loop Review Gate bắt buộc và nguyên tắc Direct-DB Isolation không dùng HTTP setup chaining).
- `references/`: 5 tài liệu hướng dẫn kỹ thuật (`domain.md`, `bva.md`, `state-transitions.md`, `security.md`, `schema.md`).
- `templates/`: 6 file mẫu tham số hóa rút trích từ bộ FR-17 (`db-manager.template.js`, `testdata.template.json`, `postman-collection.template.json`, `postman-environment.template.json`, `run-newman.template.js`, `bug-report.template.md`).

---

### 35. Session 012 — Prompt 2

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-09 11:49 (UTC+07:00)
- **User prompt:**

```text
Bổ sung thêm bước xuất báo cáo .html của newman
```

- **The AI output:**

Đã cập nhật Step 7 trong `submission/skills/api-test-generator/SKILL.md` và `templates/run-newman.template.js` để quy định rõ việc chạy Newman với `--reporters cli,json,htmlextra`, xuất báo cáo trực quan `.html` (`results/<feature>-newman-report.html`), kiểm tra sự tồn tại của file `.html` và xác thực toàn bộ 16 liên kết tương đối, cú pháp JS (`node -c`) và JSON (`JSON.parse`).

---

### 36. Session 012 — Prompt 3

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-09 11:53 (UTC+07:00)
- **User prompt:**

```text
SESSION 10: chuẩn bị kịch bản demo và prompt cho demo test trên API POST /api/admin/coupons
```

- **The AI output:**

Đã chuẩn bị kịch bản quay video demo 6 cảnh (~6 phút), checklist khởi động SUT/Newman, và bộ 2 prompt copy-paste đúng quy trình Human-in-the-Loop (Prompt 1 chạy Step 1–5 đọc đủ Spec/Backend/UI rồi dừng tại Human Review Gate; Prompt 2 thực hiện Audit + bổ sung 4 edge cases thực tế trên `POST /api/admin/coupons` rồi phê duyệt chạy Step 6–8 xuất báo cáo `.html` Newman và Bug Report).

---

### 37. Session 012 — Prompt 4

- **Name of the AI tool:** Google Antigravity (Gemini 4 Neon)
- **Date and time:** 2026-12-09 12:14 (UTC+07:00)
- **User prompt:**

```text
SESSION 10: Bổ sung hoàn tất skill và youtube demo link: https://youtu.be/RktKDIWYzkc
Rà soát lần cuối và tạo bài nộp
```

- **The AI output:**

Đã tích hợp hoàn chỉnh Agent Skill (`ID 21`) và đường dẫn Video Demo YouTube (`https://youtu.be/RktKDIWYzkc`) vào toàn bộ hồ sơ (`submission/skills/README.md`, `submission/Main-Report.md` §9.3 & §11.1 nâng điểm tự đánh giá lên `100/100`, `submission/README.md`, `submission/AI-Audit-Report.md`, `submission/requirements-list.json`, `submission/PROGRESS.md`), xuất bản đầy đủ 3 file PDF (`Main-Report.pdf`, `AI-Audit-Report.pdf`, `AI-Critique-Report.pdf`), tạo Git commit hoàn thiện, xuất lại `submission/git-log.txt`, và đóng gói file nộp bài `23120352_HW06_AI_API_100.zip` đạt đầy đủ yêu cầu §14–§17.
