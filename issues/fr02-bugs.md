# Bug Reports — API 1 (`FR-02`: Login and Account Lockout)

- **Feature / Endpoint:** `FR-02: Login and account lockout` — `POST /api/login`
- **SUT:** EShop Backend (`eshop-sut/backend/server.js`, `http://localhost:3000`)
- **Test Execution Evidence:**
  - Aggregated JSON: [`submission/tests/fr02/results/fr02-testcases-results.json`](../tests/fr02/results/fr02-testcases-results.json)
  - Raw Newman JSON: [`submission/tests/fr02/results/fr02-newman-raw.json`](../tests/fr02/results/fr02-newman-raw.json)
  - Postman GUI Evidence Screenshots: [`fr02-collection-postman.png`](../evidences/fr02-collection-postman.png), [`fr02-env-postman.png`](../evidences/fr02-env-postman.png), [`postman-script.png`](../evidences/postman-script.png), [`postman-payload.png`](../evidences/postman-payload.png), [`fr02-result-postman.png`](../evidences/fr02-result-postman.png)
- **GitHub Issues Tracker:** `https://github.com/quocthaiLN/software-testing-hw06/issues` (`#1`–`#6`, ảnh minh chứng: [`github-issue-overview.png`](../evidences/github-issue-overview.png))

---

## Bảng Tổng Hợp Lỗi FR-02

| Bug ID | Tiêu đề ngắn gọn | Mức độ | Phân loại | Đặc tả vi phạm | Phát hiện bởi (Nguồn) | Mã Test Cases FAIL | Trạng thái GitHub Issue |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **`BUG-FR02-01`** | Rò rỉ mật khẩu plaintext (`user.password`) & `reset_token` trong response đăng nhập; CSDL lưu mật khẩu plaintext | **Critical** | Security & Schema | `SEC-01`, `api_specification.md §1.2` | AI-generated + Human-audited | `FR02-TC22`, `FR02-TC23`, `FR02-TC31` | [Issue #1](https://github.com/quocthaiLN/software-testing-hw06/issues/1) |
| **`BUG-FR02-02`** | Bộ đếm `login_attempts` tăng `+2` thay vì `+1` mỗi lần sai, gây khóa tài khoản sớm ở lần sai thứ 2 | **High** | Functional (State Transition) | `FR-02` | AI-generated + Human-audited | `FR02-TC09`, `FR02-TC13`, `FR02-TC14`, `FR02-TC15`, `FR02-TC26` | [Issue #2](https://github.com/quocthaiLN/software-testing-hw06/issues/2) |
| **`BUG-FR02-03`** | Thời gian khóa tài khoản là `180s` thay vì `30s` và không reset chu kỳ bộ đếm khi thử sai sau khi hết hạn khóa | **High** | Functional (State Transition) | `FR-02` | AI-generated | `FR02-TC15`, `FR02-TC21` | [Issue #3](https://github.com/quocthaiLN/software-testing-hw06/issues/3) |
| **`BUG-FR02-04`** | JWT Token trả về từ `POST /api/login` thiếu claim thời hạn hết hạn (`exp`) | **High** | Security (JWT) | `SEC-02`, `FR-02` | AI-generated + Human-audited | `FR02-TC28` | [Issue #4](https://github.com/quocthaiLN/software-testing-hw06/issues/4) |
| **`BUG-FR02-05`** | Không chuẩn hóa email (`LOWER(TRIM(email))`) khiến tài khoản đang bị khóa nhận `401` thay vì `403` khi đổi hoa/thường hoặc thêm khoảng trắng | **Medium** | Security & State Transition | `FR-02` | **Student-Extended (AI bỏ sót)** | `FR02-TC36` | [Issue #5](https://github.com/quocthaiLN/software-testing-hw06/issues/5) |
| **`BUG-FR02-06`** | Gửi Malformed JSON hoặc `Content-Type: text/plain` gây lỗi `400`/`500` kèm rò rỉ Express HTML Stack Trace | **Medium** | Security & Protocol Robustness | `SEC-05` | **Student-Extended (AI bỏ sót)** | `FR02-TC39` (`TC39a`, `TC39b`) | [Issue #6](https://github.com/quocthaiLN/software-testing-hw06/issues/6) |

> **Thống kê nguồn phát hiện:** Tổng cộng **6 bugs thực tế** trên `FR-02` (tương ứng **12/40 test cases FAIL**): **4 bugs** phát hiện bởi bộ AI-generated + Human-audited (`BUG-FR02-01`..`BUG-FR02-04`) và **2 bugs** chỉ phát hiện được nhờ bộ **Student-Extended** mà AI ban đầu bỏ sót (`BUG-FR02-05`, `BUG-FR02-06`).

---

## Chi Tiết Từng Bug Report

### `BUG-FR02-01` — Rò rỉ mật khẩu plaintext (`user.password`) & `reset_token` trong response `POST /api/login` và lưu mật khẩu plaintext trong SQLite

- **Severity / Priority:** Critical / P0
- **Category:** Security (`SEC-01`) & JSON Schema Violation
- **Violated Specification:**
  - `eshop-sut/README.md §9 (SEC-01)`: Không lưu mật khẩu dạng plaintext; không trả về thông tin nhạy cảm (`password`, `reset_token`) trong API response.
  - `eshop-sut/api_specification.md §1.2`: Response `200 OK` chỉ trả về thông tin an toàn của `user` cùng `token`.
- **Detected By:** AI-generated + Human-audited (`FR02-TC22`, `FR02-TC23`, `FR02-TC31`).
- **Steps to Reproduce:**
  1. Khởi chạy backend SUT (`http://localhost:3000`) và seed dữ liệu: `node submission/tests/fr02/fr02-db-manager.js seed --tc FR02-TC22`.
  2. Gửi request `POST http://localhost:3000/api/login` với header `X-Student-Id: 23120352`, `Content-Type: application/json` và body:
     ```json
     { "email": "fr02_tc22@fr02test.local", "password": "SensitivePass1!" }
     ```
  3. Kiểm tra JSON response trả về và truy vấn bảng `users` trong `eshop-sut/backend/database.sqlite` (bao gồm cả tài khoản mặc định `test@eshop.com`).
- **Expected Result:**
  - Response `200 OK` chỉ trả về các trường công khai (`id`, `name`, `email`, `role`), **tuyệt đối không có** `user.password` và `user.reset_token`, khớp schema `loginSuccess200`.
  - Mật khẩu trong bảng `users` (ví dụ `test@eshop.com`) được băm bằng thuật toán mật mã an toàn (`bcrypt` / `argon2`).
- **Actual Result:**
  - `FR02-TC22`: Response `user` chứa cả `"password": "SensitivePass1!"` và `"reset_token": "9999"`.
  - `FR02-TC23`: Chuỗi mật khẩu plaintext `'AuditPass1!'` xuất hiện trực tiếp trong response body; kiểm tra DB xác nhận cả `fr02_tc23@fr02test.local` và tài khoản gốc `test@eshop.com` đều lưu mật khẩu dạng `PLAINTEXT`.
  - `FR02-TC31`: Thất bại kiểm tra JSON Schema `loginSuccess200` (từ chối thuộc tính `password` & `reset_token`).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 35 & 52: `SELECT * FROM users` lấy toàn bộ cột rồi trả thẳng `res.json({ message: "Login successful", token, user })` mà không lọc cột nhạy cảm.
  - Dòng 23–24 & 46 (và `database.js`): Lưu trực tiếp `password` dạng plaintext và so sánh chuỗi `user.password === password` thay vì dùng `bcrypt.hash` / `bcrypt.compare`.
- **Suggested Fix:** Băm mật khẩu bằng `bcrypt` (cost >= 10) khi seed/register/reset; chỉ `SELECT id, name, email, role` (hoặc tạo DTO an toàn loại bỏ `password`, `reset_token`) trước khi trả response.
- **GitHub Issue & Evidence:** [Issue #1](https://github.com/quocthaiLN/software-testing-hw06/issues/1) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR02-02` — Bộ đếm `login_attempts` tăng `+2` thay vì `+1` mỗi lần đăng nhập sai, khóa tài khoản sớm ở lần sai thứ 2

- **Severity / Priority:** High / P1
- **Category:** Functional / State Transition (`FR-02`)
- **Violated Specification:**
  - `eshop-sut/README.md §2 (FR-02)`: *"Sau mỗi lần đăng nhập sai, hệ thống tăng bộ đếm lên đúng 1 đơn vị. Nếu đăng nhập sai từ 3 lần trở lên liên tiếp, tài khoản bị tạm khóa 30 giây."*
- **Detected By:** AI-generated + Human-audited (`FR02-TC09`, `FR02-TC13`, `FR02-TC14`, `FR02-TC15`, `FR02-TC26`).
- **Steps to Reproduce:**
  1. Seed dữ liệu cho `FR02-TC13` (`login_attempts = 0`) và `FR02-TC14` (`login_attempts = 1`):
     `node submission/tests/fr02/fr02-db-manager.js seed --tc FR02-TC13`
  2. Gửi **1** request `POST http://localhost:3000/api/login` với sai mật khẩu cho `fr02_tc13@fr02test.local` (trạng thái `S0 -> S1`).
  3. Kiểm tra DB bằng `node submission/tests/fr02/fr02-db-manager.js verify --tc FR02-TC13`.
  4. Lặp lại với `FR02-TC14` (đang ở `login_attempts = 1`, trạng thái `S1 -> S2`).
- **Expected Result:**
  - `FR02-TC09`, `FR02-TC13`, `FR02-TC26`: Từ `0` tăng lên đúng **`1`**, `locked_until = null`.
  - `FR02-TC14`: Từ `1` tăng lên đúng **`2`**, tài khoản **chưa bị khóa** (`locked_until = null`).
  - `FR02-TC15`: Từ `2` tăng lên đúng **`3`**, bắt đầu khóa.
- **Actual Result:**
  - `FR02-TC09`, `FR02-TC13`, `FR02-TC26`: `login_attempts` nhảy từ `0` lên **`2`** (dư `+1`).
  - `FR02-TC14`: `login_attempts` nhảy từ `1` lên **`3`** và lập tức gán `locked_until = "2026-12-07T09:51:30.319Z"` (khóa tài khoản sớm ngay ở lần sai thứ 2).
  - `FR02-TC15`: `login_attempts` nhảy từ `2` lên **`4`**.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 54: `const newAttempts = user.login_attempts + 2;` — cộng `2` thay vì cộng `1`.
- **Suggested Fix:** Đổi dòng 54 thành `const newAttempts = user.login_attempts + 1;`.
- **GitHub Issue & Evidence:** [Issue #2](https://github.com/quocthaiLN/software-testing-hw06/issues/2) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR02-03` — Thời gian khóa tài khoản thực tế là `180 giây` thay vì `30 giây` và không reset chu kỳ bộ đếm sau khi hết hạn khóa

- **Severity / Priority:** High / P1
- **Category:** Functional / State Transition (`FR-02`)
- **Violated Specification:**
  - `eshop-sut/README.md §2 (FR-02)`: Thời gian khóa tạm thời ở môi trường demo là **30 giây**; sau khi hết hạn khóa (`S4`), một lần nhập sai đơn lẻ phải bắt đầu chu kỳ đếm mới (`login_attempts = 1`, chưa bị khóa lại ngay).
- **Detected By:** AI-generated (`FR02-TC15`, `FR02-TC21`).
- **Steps to Reproduce:**
  1. Chạy `node submission/tests/fr02/run-fr02-newman.js` (hoặc seed & gửi request cho `FR02-TC15` và `FR02-TC21`).
  2. Với `FR02-TC15` (đang ở `login_attempts = 2`), gửi 1 request sai mật khẩu và đo khoảng `locked_until - now` trong DB.
  3. Với `FR02-TC21` (đã hết hạn khóa: `login_attempts = 3`, `locked_until = now - 60s`), gửi 1 request sai mật khẩu và kiểm tra `login_attempts`, `locked_until` trong DB.
- **Expected Result:**
  - `FR02-TC15`: Thời gian khóa `locked_until - now` nằm trong khoảng **`30s`** (dung sai kiểm thử `25s..35s`).
  - `FR02-TC21`: Vì khóa cũ đã hết hạn, hệ thống reset chu kỳ bộ đếm: `login_attempts = 1`, `locked_until = null`.
- **Actual Result:**
  - `FR02-TC15`: `lockedDurationSec = 179s` (~180 giây = 3 phút, gấp 6 lần đặc tả).
  - `FR02-TC21`: `login_attempts` cộng dồn từ `3` thành **`5`** và gán ngay `locked_until = "2026-12-07T09:51:30.477Z"` (tái khóa lập tức 180s ngay ở lần sai đầu tiên sau khi mở khóa).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 57: `lockedUntil = new Date(Date.now() + 180000).toISOString();` dùng `180000 ms` thay vì `30000 ms`.
  - Dòng 40–58: Khi `user.locked_until` tồn tại nhưng đã quá hạn (`new Date() >= new Date(user.locked_until)`), code không reset `baseAttempts = 0` trước khi cộng thêm lần sai mới.
- **Suggested Fix:** Đổi hằng số khóa sang `30000` (30 giây); nếu `user.locked_until && new Date() >= new Date(user.locked_until)` thì đặt lại bộ đếm nền về `0` trước khi tính `newAttempts`.
- **GitHub Issue & Evidence:** [Issue #3](https://github.com/quocthaiLN/software-testing-hw06/issues/3) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR02-04` — JWT Token trả về từ `POST /api/login` thiếu claim thời hạn hết hạn (`exp`)

- **Severity / Priority:** High / P1
- **Category:** Security (`SEC-02`)
- **Violated Specification:**
  - `eshop-sut/README.md §9 (SEC-02)` & chuẩn bảo mật JWT (RFC 7519): Token xác thực phải có thời hạn hết hạn (`exp`) để hạn chế rủi ro chiếm đoạt phiên vĩnh viễn.
- **Detected By:** AI-generated + Human-audited (`FR02-TC28`).
- **Steps to Reproduce:**
  1. Seed tài khoản `FR02-TC28` và gửi `POST http://localhost:3000/api/login` với thông tin hợp lệ (`fr02_tc28@fr02test.local`).
  2. Giải mã phần payload (Base64URL) của chuỗi `token` nhận được trong response `200 OK`.
- **Expected Result:**
  - Payload JWT chứa đầy đủ `id`, `role`, `iat` và **`exp`** (với `exp > iat`).
- **Actual Result:**
  - Payload JWT thực tế chỉ có `{ id: 88, role: 'user', iat: ... }` — **không có thuộc tính `exp`**. Token có hiệu lực vô thời hạn cho đến khi đổi `SECRET_KEY` (vốn cũng đang bị hardcode trong mã nguồn tại dòng 9).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 51: `const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY);` thiếu tham số cấu hình `{ expiresIn: "1h" }` (hoặc thời hạn phù hợp).
- **Suggested Fix:** Cập nhật `jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" })` và nạp secret từ biến môi trường thay vì hardcode.
- **GitHub Issue & Evidence:** [Issue #4](https://github.com/quocthaiLN/software-testing-hw06/issues/4) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR02-05` — Không chuẩn hóa email (`LOWER(TRIM(email))`) khiến tài khoản đang bị khóa nhận `401` thay vì `403` khi đổi chữ hoa/thường hoặc thêm khoảng trắng

- **Severity / Priority:** Medium / P2
- **Category:** Security & State Transition (`FR-02`) — **Lỗi AI bỏ sót, Student-Extended phát hiện**
- **Violated Specification:**
  - `eshop-sut/README.md §2 (FR-02)`: Tài khoản đang ở trạng thái khóa (`S3`) phải bị từ chối với thông báo khóa (`403 Forbidden`) bất kể cách viết hoa/thường hay khoảng trắng thừa ở email.
- **Detected By:** **Student-Extended (`FR02-TC36`)** — AI ban đầu bỏ sót do coi `email` là khóa chuỗi tĩnh và không xét collation `BINARY` phân biệt hoa/thường của SQLite.
- **Steps to Reproduce:**
  1. Seed tài khoản `fr02_tc36@fr02test.local` ở trạng thái đang bị khóa (`login_attempts = 3`, `locked_until = now + 25s`):
     `node submission/tests/fr02/fr02-db-manager.js seed --tc FR02-TC36`
  2. Gửi `POST http://localhost:3000/api/login` với biến thể chữ hoa và khoảng trắng:
     ```json
     { "email": "  FR02_TC36@FR02TEST.LOCAL  ", "password": "ValidPass1!" }
     ```
- **Expected Result:**
  - Hệ thống chuẩn hóa email (`trim().toLowerCase()`), nhận diện đúng tài khoản đang bị khóa và trả về **`403 Forbidden`** với thông báo tài khoản bị khóa.
- **Actual Result:**
  - Hệ thống trả về **`401 Unauthorized`** (`{ "error": "Invalid email or password" }`) vì câu truy vấn SQLite không tìm thấy bản ghi khớp chính xác chuỗi hoa/khoảng trắng, dẫn tới sai lệch trạng thái khóa tài khoản và hành vi không nhất quán theo chuẩn email case-insensitive (RFC 5321 domain part).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 35: `db.get("SELECT * FROM users WHERE email = ?", [email], ...)` không chuẩn hóa `email` đầu vào cũng như cột `email` trong truy vấn SQLite.
- **Suggested Fix:** Chuẩn hóa `const normalizedEmail = String(email || "").trim().toLowerCase();` tại cả `/api/register` và `/api/login`, đồng thời truy vấn bằng `WHERE LOWER(TRIM(email)) = ?`.
- **GitHub Issue & Evidence:** [Issue #5](https://github.com/quocthaiLN/software-testing-hw06/issues/5) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR02-06` — Gửi Malformed JSON hoặc `Content-Type: text/plain` gây lỗi `400`/`500` và rò rỉ Express HTML Stack Trace

- **Severity / Priority:** Medium / P2
- **Category:** Security & Protocol Robustness (`SEC-05`) — **Lỗi AI bỏ sót, Student-Extended phát hiện**
- **Violated Specification:**
  - API REST JSON chuẩn & `SEC-05`: Mọi lỗi đầu vào/giao thức phải trả về JSON error sạch (`application/json`, mã `400` hoặc `415`), tuyệt đối không trả về `500 Internal Server Error` và không rò rỉ HTML stack trace / đường dẫn file nội bộ máy chủ.
- **Detected By:** **Student-Extended (`FR02-TC39`: `FR02-TC39a`, `FR02-TC39b`)** — AI ban đầu bỏ sót do mặc định payload luôn là JSON hợp lệ khớp Content-Type.
- **Steps to Reproduce:**
  1. **Trường hợp A (Malformed JSON — `FR02-TC39a`):** Gửi `POST http://localhost:3000/api/login` với `Content-Type: application/json` và raw body hỏng cú pháp: `{"email": "broken@fr02test.local", "password": `.
  2. **Trường hợp B (Sai Content-Type — `FR02-TC39b`):** Gửi `POST http://localhost:3000/api/login` với `Content-Type: text/plain` và body: `email=a@b.co&password=123`.
- **Expected Result:**
  - Cả hai trường hợp trả về status **`400 Bad Request`** hoặc **`415 Unsupported Media Type`** (không bao giờ `500`), header `Content-Type` chứa `application/json`, và body chỉ gồm thông báo lỗi ngắn gọn không chứa HTML hay stack trace.
- **Actual Result:**
  - **Trường hợp A (`FR02-TC39a`):** Trả status `400`, nhưng `Content-Type` là **`text/html; charset=utf-8`** chứa toàn bộ Express HTML Stack Trace (`SyntaxError: Unexpected end of JSON input` kèm đường dẫn thư mục server).
  - **Trường hợp B (`FR02-TC39b`):** Trả status **`500 Internal Server Error`** với `Content-Type: text/html; charset=utf-8` và HTML Stack Trace (`TypeError: Cannot destructure property 'email' of 'req.body' as it is undefined.`).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 12: Dùng `app.use(bodyParser.json())` nhưng không đăng ký Express error-handling middleware `(err, req, res, next)` để bắt `SyntaxError` của `body-parser` và trả JSON sạch.
  - Dòng 33: `const { email, password } = req.body;` destructuring trực tiếp không kiểm tra `req.body` khi request không phải `application/json`.
- **Suggested Fix:**
  1. Kiểm tra `req.body` an toàn (`const { email, password } = req.body || {};`) và trả `415`/`400` JSON nếu `Content-Type` không phải `application/json`.
  2. Đăng ký global JSON error handler cuối file `server.js` để bắt mọi lỗi cú pháp JSON (`err.status === 400`) và lỗi nội bộ mà không tiết lộ stack trace.
- **GitHub Issue & Evidence:** [Issue #6](https://github.com/quocthaiLN/software-testing-hw06/issues/6) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)
