# Bug Reports — API 3 (`FR-17`: Coupon Management CRUD / Quản Lý Mã Giảm Giá)

- **Feature / Endpoints:** `FR-17: Quản Lý Mã Giảm Giá (Admin CRUD)` — `GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id`
- **SUT:** EShop Backend (`eshop-sut/backend/server.js` & `eshop-sut/backend/database.js`, `http://localhost:3000`)
- **Test Execution Evidence:**
  - Aggregated JSON (120/120 TCs): [`submission/tests/fr17/results/fr17-testcases-results.json`](../tests/fr17/results/fr17-testcases-results.json)
  - Raw Newman JSON (141/141 requests): [`submission/tests/fr17/results/fr17-newman-raw.json`](../tests/fr17/results/fr17-newman-raw.json)
  - Postman Collection & Environment: [`FR17-Coupon-Management.postman_collection.json`](../tests/fr17/postman/FR17-Coupon-Management.postman_collection.json) & [`EShop-Local.postman_environment.json`](../tests/fr17/postman/EShop-Local.postman_environment.json)
  - Postman GUI Evidence Screenshots: [`fr17-collection-postman.png`](../evidences/fr17-collection-postman.png), [`fr17-env-postman.png`](../evidences/fr17-env-postman.png), [`fr17-result-postman.png`](../evidences/fr17-result-postman.png)
- **GitHub Issues Tracker:** `https://github.com/quocthaiLN/software-testing-hw06/issues` (`#18`–`#26`, ảnh minh chứng: [`github-issue-overview.png`](../evidences/github-issue-overview.png), [`github-issue-BUG-FR17-01.png`](../evidences/github-issue-BUG-FR17-01.png))

---

## Bảng Tổng Hợp Lỗi FR-17

| Bug ID | Tiêu đề ngắn gọn | Endpoint | Mức độ | Phân loại | Đặc tả vi phạm | Phát hiện bởi (Nguồn) | Mã Test Cases FAIL (45 TCs) | Trạng thái GitHub Issue |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **`BUG-FR17-01`** | Lỗ hổng leo thang đặc quyền (`Privilege Escalation`): cả 3 API quản trị không kiểm tra `req.user.role === 'admin'`, cho phép user thường đọc, tạo và xóa coupon | Cả 3 API (`GET`, `POST`, `DELETE`) | **Critical** | Security (`SEC-03`, `FR-12`) | `FR-12`, `FR-17`, `SEC-03` | AI-generated + Human-audited | `FR17-GET-TC27`, `FR17-POST-TC26`, `FR17-DEL-TC27` (3) | [Issue #18](https://github.com/quocthaiLN/software-testing-hw06/issues/18) |
| **`BUG-FR17-02`** | Middleware `authenticateToken` bỏ qua kiểm tra Auth Scheme (`split(" ")[1]`), chấp nhận `Authorization: Basic <valid_jwt>` để đọc/xóa coupon | `GET /api/coupons`, `DELETE /api/admin/coupons/:id` | **High** | Security (`SEC-02`) | `SEC-02`, Bearer Auth RFC 6750 | **Student-Extended (AI bỏ sót)** | `FR17-GET-TC36` (`TC36a`), `FR17-DEL-TC40` (`TC40c`) (2) | [Issue #19](https://github.com/quocthaiLN/software-testing-hw06/issues/19) |
| **`BUG-FR17-03`** | Chấp nhận Stale / Orphaned Admin JWT (Admin đã bị xóa khỏi DB hoặc đã bị hạ quyền xuống `user`) để đọc danh sách và xóa coupon | `GET /api/coupons`, `DELETE /api/admin/coupons/:id` | **High** | Security (`SEC-02`, `SEC-03`) | `FR-12`, `SEC-02`, `SEC-03` | **Student-Extended (AI bỏ sót)** | `FR17-GET-TC37` (`TC37a/b`), `FR17-DEL-TC40` (`TC40b`) (2) | [Issue #20](https://github.com/quocthaiLN/software-testing-hw06/issues/20) |
| **`BUG-FR17-04`** | `POST /api/admin/coupons` hoàn toàn thiếu validation đầu vào, BVA, kiểu dữ liệu và mắc bẫy `max_uses_per_user \|\| 1` (ghi dữ liệu rác/âm/XSS/10k ký tự vào SQLite với `200 OK`) | `POST /api/admin/coupons` | **Critical** | Input Validation, BVA & Security (`SEC-04`) | `FR-17`, `api_specification.md §6.4`, `SEC-04` | AI-generated + **Student-Extended** | `FR17-POST-TC03`, `TC04`, `TC06`–`TC09`, `TC12`, `TC14`–`TC16`, `TC22`, `TC28`, `TC34`–`TC39` (`TC38a`) (18) | [Issue #21](https://github.com/quocthaiLN/software-testing-hw06/issues/21) |
| **`BUG-FR17-05`** | Trùng `code` trên `POST /api/admin/coupons` trả `500 Internal Server Error` rò rỉ `SQLITE_CONSTRAINT` (`SEC-01`) và thiếu chuẩn hóa trim/case-insensitive | `POST /api/admin/coupons` | **High** | Error Handling, Normalization & Security (`SEC-01`) | `FR-17`, `api_specification.md §6.4`, `SEC-01` | AI-generated + **Student-Extended** | `FR17-POST-TC19`, `TC20`, `TC21`, `TC30`, `TC32`, `FR17-POST-TC38` (`TC38b/c`) (6) | [Issue #22](https://github.com/quocthaiLN/software-testing-hw06/issues/22) |
| **`BUG-FR17-06`** | `DELETE /api/admin/coupons/:id` bỏ qua `this.changes === 0` và thiếu kiểm tra `:id`: trả `200 OK` cho ID không tồn tại, Double-DELETE, số âm/`0`/float/`NaN`/`Infinity`/`1e2`, mã `code`, SQLi & XSS | `DELETE /api/admin/coupons/:id` | **High** | Functional, State Transition & Validation | `FR-17`, `api_specification.md §6.4`, `SEC-04/05` | AI-generated + **Student-Extended** | `FR17-DEL-TC06`–`TC11`, `TC20`, `TC28`, `TC29`, `TC32`, `TC37`, `TC38` (`38a–d`), `TC39` (13) | [Issue #23](https://github.com/quocthaiLN/software-testing-hw06/issues/23) |
| **`BUG-FR17-07`** | Xóa coupon đã được sử dụng để lại bản ghi mồ côi (`Orphaned Records`) trong bảng `coupon_usage` do thiếu `ON DELETE CASCADE` / dọn dẹp liên bảng | `DELETE /api/admin/coupons/:id` | **High** | Data Integrity & State Transition | `FR-17`, Relational DB Integrity | **Student-Extended (AI bỏ sót)** | `FR17-DEL-TC36` (1 — API PASS, DB FAIL) | [Issue #24](https://github.com/quocthaiLN/software-testing-hw06/issues/24) |
| **`BUG-FR17-08`** | Gửi Malformed JSON hoặc `Content-Type: text/plain` tới `POST /api/admin/coupons` trả `400`/`500` kèm Express `text/html` Stack Trace rò rỉ đường dẫn hệ thống | `POST /api/admin/coupons` | **Medium** | Security & Protocol Robustness (`SEC-01`) | `SEC-01`, REST JSON Protocol | **Student-Extended (AI bỏ sót)** | `FR17-POST-TC40` (`TC40a`, `TC40b`) (1) | [Issue #25](https://github.com/quocthaiLN/software-testing-hw06/issues/25) |
| **`BUG-FR17-09`** | Thiếu Security/Cache Headers (`Cache-Control: no-store`, `X-Content-Type-Options: nosniff`) và trả Express HTML `404` khi sai HTTP method (`PUT /api/coupons`) hoặc thiếu `:id` (`DELETE /api/admin/coupons/`) | `GET /api/coupons`, `DELETE /api/admin/coupons/:id` | **Low** | Security (`SEC-07`) & Protocol Consistency | `SEC-01`, `SEC-07`, REST JSON Protocol | **Student-Extended (AI bỏ sót)** | `FR17-GET-TC40` (`TC40a/b`), `FR17-DEL-TC40` (`TC40a`) (2) | [Issue #26](https://github.com/quocthaiLN/software-testing-hw06/issues/26) |

> **Thống kê nguồn phát hiện:** Tổng cộng **9 bugs thực tế** trên `FR-17` (bao phủ 100% **45/120 test cases FAIL**: `4/40` ở `GET /api/coupons`, `25/40` ở `POST /api/admin/coupons` và `16/40` ở `DELETE /api/admin/coupons/:id`; lưu ý `FR17-POST-TC38` và `FR17-DEL-TC40` có nhiều biến thể con chạm các bug độc lập):
> - **1 bug** phát hiện bởi bộ AI-generated + Human-audited (`BUG-FR17-01`).
> - **3 bugs** được AI phát hiện ở mức cơ bản và **Student-Extended mở rộng phát hiện thêm các biến thể nghiêm trọng** (`BUG-FR17-04` thiếu từng trường/`null`/`-1`/`1.5`/10k-char/uppercase `type`, `BUG-FR17-05` bypass `UNIQUE` bằng chữ thường/khoảng trắng, `BUG-FR17-06` Double-DELETE thực tế trên cùng ID/`INT64_MAX+1`/`1e2`/`NaN`/`Infinity`/nhầm `code` thay `:id`).
> - **5 bugs** **chỉ phát hiện được nhờ bộ Student-Extended mà AI ban đầu bỏ sót hoàn toàn** (`BUG-FR17-02`, `BUG-FR17-03`, `BUG-FR17-07`, `BUG-FR17-08`, `BUG-FR17-09`).

---

## Chi Tiết Từng Bug Report

### `BUG-FR17-01` — Lỗ hổng leo thang đặc quyền (`Privilege Escalation`): cả 3 API quản trị không kiểm tra `req.user.role === 'admin'`

- **Severity / Priority:** Critical / P0
- **Category:** Security — Broken Access Control / Privilege Escalation (`FR-12`, `SEC-03`)
- **Endpoints:** `GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id`
- **Violated Specification:**
  - `eshop-sut/README.md §6 (FR-12, FR-17)` & `§9 (SEC-03)`: *"Tất cả các API quản trị (`/api/admin/*` và danh sách quản trị coupon) chỉ cho phép tài khoản có `role = 'admin'` truy cập; tài khoản `role = 'user'` phải bị từ chối với `403 Forbidden`."*
  - `eshop-sut/api_specification.md §5.2, §6.4`: Yêu cầu quyền Admin cho toàn bộ thao tác xem danh sách quản trị, thêm mới và xóa coupon.
- **Detected By:** AI-generated + Human-audited (`FR17-GET-TC27`, `FR17-POST-TC26`, `FR17-DEL-TC27`).
- **Steps to Reproduce:**
  1. Khởi động backend SUT (`http://localhost:3000`) và seed dữ liệu: `node submission/tests/fr17/fr17-db-manager.js seed`.
  2. Ký JWT hợp lệ cho tài khoản khách hàng thường (`role: "user"`):
     - `FR17-GET-TC27`: Gửi `GET /api/coupons` với `Authorization: Bearer <user_jwt>` và `X-Student-Id: 23120352`.
     - `FR17-POST-TC26`: Gửi `POST /api/admin/coupons` với `Authorization: Bearer <user_jwt>` và body tạo mã `FR17_POST_TC26`.
     - `FR17-DEL-TC27`: Gửi `DELETE /api/admin/coupons/<id_FR17_DEL_TC27>` với `Authorization: Bearer <user_jwt>`.
- **Expected Result:**
  - Cả 3 API phải từ chối với **`403 Forbidden`** (`{ "error": "Forbidden: Admin access required" }`).
  - Trong DB: `FR17_POST_TC26` **không** được tạo (`couponExists: false`) và `FR17_DEL_TC27` vẫn **nguyên vẹn** (`couponExists: true`).
- **Actual Result:**
  - `FR17-GET-TC27`: Trả **`200 OK`** cùng toàn bộ mảng 83+ coupons của hệ thống.
  - `FR17-POST-TC26`: Trả **`200 OK`** `{"message":"Coupon created","id":...}` và DB xác nhận `FR17_POST_TC26` **đã bị chèn** (`expected=false, actual=true`).
  - `FR17-DEL-TC27`: Trả **`200 OK`** `{"message":"Coupon deleted"}` và DB xác nhận `FR17_DEL_TC27` **đã bị xóa** (`expected=true, actual=false`).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 356 (`GET /api/coupons`), dòng 457 (`POST /api/admin/coupons`) và dòng 483 (`DELETE /api/admin/coupons/:id`) chỉ gắn `authenticateToken` mà **không gắn middleware kiểm tra phân quyền `requireAdmin` (`req.user.role === 'admin'`)**.
- **Suggested Fix:** Bổ sung middleware kiểm tra vai trò và gắn vào cả 3 route quản trị:
  ```js
  const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Admin access required" });
    }
    next();
  };
  ```
- **GitHub Issue & Evidence:** [Issue #18](https://github.com/quocthaiLN/software-testing-hw06/issues/18) — [`github-issue-overview.png`](../evidences/github-issue-overview.png), [`github-issue-BUG-FR17-01.png`](../evidences/github-issue-BUG-FR17-01.png)

---

### `BUG-FR17-02` — Middleware `authenticateToken` bỏ qua kiểm tra Auth Scheme, chấp nhận `Authorization: Basic <valid_jwt>`

- **Severity / Priority:** High / P1
- **Category:** Security — Authentication Scheme Bypass (`SEC-02`)
- **Endpoints:** `GET /api/coupons`, `DELETE /api/admin/coupons/:id` (ảnh hưởng toàn bộ route dùng `authenticateToken`)
- **Violated Specification:**
  - `eshop-sut/README.md §9 (SEC-02)` & RFC 6750 (Bearer Token Usage): API chỉ được chấp nhận JWT qua scheme `Authorization: Bearer <token>`.
- **Detected By:** **Student-Extended (AI bỏ sót)** (`FR17-GET-TC36` — biến thể `TC36a`; `FR17-DEL-TC40` — biến thể `TC40c`).
- **Steps to Reproduce:**
  1. Seed dữ liệu cho `FR17-GET-TC36` và `FR17-DEL-TC40`.
  2. Lấy JWT hợp lệ của Admin, gửi với tiền tố sai `Authorization: Basic <valid_jwt>` (thay vì `Bearer`):
     - `FR17-GET-TC36a`: `GET http://localhost:3000/api/coupons`
     - `FR17-DEL-TC40c`: `DELETE http://localhost:3000/api/admin/coupons/<id_FR17_DEL_TC40>`
- **Expected Result:**
  - Cả 2 request phải bị từ chối với **`401 Unauthorized`** (hoặc **`403 Forbidden`**) theo JSON schema `{ "error": string }`.
  - Coupon `FR17_DEL_TC40` không bị xóa khỏi DB.
- **Actual Result:**
  - `FR17-GET-TC36a`: Trả **`200 OK`** kèm toàn bộ danh sách coupon (trong khi `TC36b` raw JWT không prefix trả `401` do `split(" ")[1]` là `undefined`).
  - `FR17-DEL-TC40c`: Trả **`200 OK`** `{"message":"Coupon deleted"}` và xóa luôn coupon `FR17_DEL_TC40` trong DB (`expected=true, actual=false`).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 101–103 trong `authenticateToken`:
    ```js
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    ```
    Chỉ tách chuỗi theo dấu cách và lấy phần tử thứ 2 mà không kiểm tra `parts.length === 2 && parts[0] === "Bearer"`.
- **Suggested Fix:** Kiểm tra nghiêm ngặt chuẩn `Bearer`:
  ```js
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const token = authHeader.slice(7).trim();
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  ```
- **GitHub Issue & Evidence:** [Issue #19](https://github.com/quocthaiLN/software-testing-hw06/issues/19) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR17-03` — Chấp nhận Stale / Orphaned Admin JWT (Admin đã bị xóa khỏi DB hoặc đã bị hạ quyền xuống `user`)

- **Severity / Priority:** High / P1
- **Category:** Security — Session/Role Revocation Failure (`SEC-02`, `SEC-03`)
- **Endpoints:** `GET /api/coupons`, `DELETE /api/admin/coupons/:id`
- **Violated Specification:**
  - `eshop-sut/README.md §6 (FR-12)`, `§9 (SEC-02, SEC-03)`: Tài khoản đã bị xóa hoặc bị thu hồi quyền Admin không được phép tiếp tục thực hiện thao tác quản trị bằng JWT cũ.
- **Detected By:** **Student-Extended (AI bỏ sót)** (`FR17-GET-TC37` — `TC37a/b`; `FR17-DEL-TC40` — `TC40b`).
- **Steps to Reproduce:**
  1. **Trường hợp A — Deleted Admin (`FR17-GET-TC37a`, `FR17-DEL-TC40b`):** Ký JWT hợp lệ chứa `{ id: 999991, role: "admin" }` (hoặc `id: 999992`) không tồn tại trong bảng `users`, sau đó gọi `GET /api/coupons` và `DELETE /api/admin/coupons/<id_FR17_DEL_TC40>`.
  2. **Trường hợp B — Downgraded Admin (`FR17-GET-TC37b`):** Seed user `fr17_get_tc37_downgraded@fr17test.local` với `role = 'user'` trong DB, nhưng gửi JWT cũ còn hạn có payload `{ id: <userId>, role: "admin" }` tới `GET /api/coupons`.
- **Expected Result:**
  - Cả 3 biến thể phải bị từ chối với **`401 Unauthorized`** hoặc **`403 Forbidden`** (`{ "error": string }`) và không cho phép đọc/xóa coupon.
- **Actual Result:**
  - `FR17-GET-TC37a` (Admin bị xóa): Trả **`200 OK`** cùng danh sách coupon.
  - `FR17-GET-TC37b` (Admin đã hạ quyền xuống `user` trong DB): Trả **`200 OK`** cùng danh sách coupon.
  - `FR17-DEL-TC40b` (Admin bị xóa): Trả **`200 OK`** `{"message":"Coupon deleted"}` và **xóa thành công** `FR17_DEL_TC40` trong DB.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 105–109 (`authenticateToken`): chỉ gọi `jwt.verify(token, SECRET_KEY)` và gán thẳng `req.user = user` từ payload JWT mà không đối chiếu sự tồn tại và `role` hiện hành của `user.id` trong bảng `users`.
- **Suggested Fix:** Trong `authenticateToken` (hoặc `requireAdmin`), truy vấn `SELECT id, role FROM users WHERE id = ?`: trả `401` nếu user không còn tồn tại và trả `403` nếu `dbUser.role !== 'admin'`.
- **GitHub Issue & Evidence:** [Issue #20](https://github.com/quocthaiLN/software-testing-hw06/issues/20) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR17-04` — `POST /api/admin/coupons` hoàn toàn thiếu validation đầu vào, BVA, kiểu dữ liệu và mắc bẫy `max_uses_per_user || 1`

- **Severity / Priority:** Critical / P0
- **Category:** Input Validation, Boundary Value Analysis, Type Safety & Security (`SEC-04`)
- **Endpoint:** `POST /api/admin/coupons`
- **Violated Specification:**
  - `eshop-sut/README.md §6 (FR-17)` & `eshop-sut/api_specification.md §6.4`: Yêu cầu đầy đủ các trường bắt buộc hợp lệ: `code` (chuỗi không rỗng, có giới hạn độ dài, không chứa mã độc HTML/script), `type` thuộc `{"percent", "fixed"}`, `discount_value > 0` (và `<= 100` nếu `percent`), `min_order_amount >= 0`, `expired_at` là ngày hợp lệ trong tương lai, `max_uses_per_user` là số nguyên `>= 1`.
- **Detected By:** AI-generated (`FR17-POST-TC03`, `TC04`, `TC06`–`TC09`, `TC12`, `TC14`–`TC16`, `TC22`, `TC28`, `TC34`, `TC35`) + **Student-Extended (`FR17-POST-TC36`, `TC37`, `TC38a`, `TC39`)**.
- **Steps to Reproduce:**
  1. Seed dữ liệu bằng `node submission/tests/fr17/fr17-db-manager.js seed` và gửi các request `POST http://localhost:3000/api/admin/coupons` với JWT Admin hợp lệ:
     - **Thiếu trường bắt buộc / Body rỗng:** thiếu `code` (`TC03`), thiếu `type` (`TC07`), body `{}` (`TC35`), và thiếu riêng lẻ `discount_value`, `expired_at`, `min_order_amount`, `max_uses_per_user` hoặc truyền `max_uses_per_user: null` (`TC36a–TC36e`).
     - **Chuỗi `code` không hợp lệ / quá khổ / XSS:** `code = ""` (`TC04`), `code = "   "` chỉ gồm khoảng trắng (`TC38a`), `code` dài `10,000` ký tự (`TC39a`), `code = "FR17_POST_TC28<script>alert(1)</script>"` (`TC28`).
     - **Sai enum `type`:** `"cashback"` (`TC06`), `"PERCENT"` (`TC39b`), `"Fixed"` (`TC39c`).
     - **Vi phạm BVA / kiểu dữ liệu số:** `discount_value = 0` (`TC08`), `-10` (`TC09`), `percent = 101` (`TC12`), `min_order_amount = -1` (`TC14`), `discount_value = "not_a_number"` & `min_order_amount = "abc"` (`TC34`).
     - **Bẫy `max_uses_per_user`:** `0` (`TC16`), `-1` (`TC37a`), `1.5` (`TC37b`).
     - **Ngày hết hạn không hợp lệ:** `"not-a-valid-date"` (`TC15`), ngày quá khứ `"2020-01-01"` (`TC22`).
- **Expected Result:**
  - Tất cả 18 test cases (28 request biến thể) phải bị từ chối với **`400 Bad Request`** (hoặc `413` cho chuỗi 10.000 ký tự) theo schema `{ "error": string }`.
  - DB post-check: **Không** chèn bất kỳ bản ghi rác nào vào bảng `coupons` (`couponExists: false`, `noNullCodeInserted: 0`).
- **Actual Result:**
  - **100% 18/18 test cases đều trả `200 OK` (`{"message":"Coupon created","id":...}`)** và chèn thẳng dữ liệu sai vào SQLite:
    - `TC03` & `TC35` (thiếu `code` / `{}`): DB ghi nhận `4` dòng có `code IS NULL` (`noNullCodeInserted: expected=0, actual=4`).
    - `TC16` (`max_uses_per_user = 0`) & `TC36d/e` (thiếu / `null`): biểu thức `max_uses_per_user || 1` tự động ép thành `1` và lưu thành công.
    - `TC37a` (`max_uses_per_user = -1`): vì `-1` là giá trị **truthy** trong JavaScript, biểu thức `-1 || 1` trả về **`-1`** và ghi thẳng `-1` vào SQLite!
    - `TC37b` (`1.5`), `TC38a` (`"   "`), `TC39a` (chuỗi 10.000 ký tự), `TC39b/c` (`"PERCENT"`, `"Fixed"`), `TC28` (`<script>`), `TC34` (chuỗi chữ trong cột số): tất cả đều được lưu thành công trong bảng `coupons` (`expected=false, actual=true`).
- **Root Cause (`eshop-sut/backend/server.js` & `database.js`):**
  - `server.js:458–480`: Handler đọc thẳng `req.body` rồi chạy `INSERT INTO coupons ...` mà không có bất kỳ câu lệnh kiểm tra nào; dòng 474 dùng `max_uses_per_user || 1` gây nhầm lẫn giữa giá trị `0`/`null`/`undefined` và cho lọt số âm/thập phân.
  - `database.js:29–38`: Cột `code`, `type`, `discount_value`, `expired_at` đều thiếu ràng buộc `NOT NULL` và `CHECK`.
- **Suggested Fix:** Bổ sung tầng validation đầy đủ trước `db.run` (kiểm tra `typeof code === "string"`, `code.trim().length` trong `[1, 64]`, regex ký tự an toàn; `["percent", "fixed"].includes(type)`; `typeof discount_value === "number" && Number.isFinite(discount_value) && discount_value > 0` và `<= 100` nếu `percent`; `typeof min_order_amount === "number" && min_order_amount >= 0`; `expired_at` parse được thành ngày hợp lệ `> Date.now()`; `Number.isInteger(max_uses_per_user) && max_uses_per_user >= 1`), trả `400 Bad Request` nếu vi phạm.
- **GitHub Issue & Evidence:** [Issue #21](https://github.com/quocthaiLN/software-testing-hw06/issues/21) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR17-05` — Trùng `code` trên `POST /api/admin/coupons` trả `500 Internal Server Error` rò rỉ `SQLITE_CONSTRAINT` (`SEC-01`) & thiếu chuẩn hóa trim/case-insensitive

- **Severity / Priority:** High / P1
- **Category:** Error Handling, Data Normalization & Security (`SEC-01`)
- **Endpoint:** `POST /api/admin/coupons`
- **Violated Specification:**
  - `eshop-sut/api_specification.md §6.4` & `FR-17`: Mã giảm giá phải duy nhất; khi trùng mã phải trả lỗi client `409 Conflict` (hoặc `400 Bad Request`) với thông báo thân thiện, không trả `500`.
  - `eshop-sut/README.md §9 (SEC-01)`: Không được rò rỉ thông tin nội bộ hệ thống/CSDL (`SQLITE_CONSTRAINT`) ra response.
- **Detected By:** AI-generated (`FR17-POST-TC19`, `TC20`, `TC21`, `TC30`, `TC32`) + **Student-Extended (`FR17-POST-TC38` — biến thể `TC38b`, `TC38c`)**.
- **Steps to Reproduce:**
  1. **Trường hợp A — Trùng chính xác (`TC19`, `TC20`, `TC21`, `TC30`, `TC32`):** Seed coupon đang tồn tại (trạng thái Active `0/1`, Exhausted `1/1`, hoặc Inactive `is_active = 0`), sau đó gửi `POST /api/admin/coupons` với cùng `code`.
  2. **Trường hợp B — Trùng khác hoa/thường hoặc có khoảng trắng thừa (`TC38b`, `TC38c`):** Seed coupon `FR17_POST_TC38_DUP`, sau đó gửi `POST /api/admin/coupons` với `"code": "fr17_post_tc38_dup"` (`TC38b`) và `"code": " FR17_POST_TC38_DUP "` (`TC38c`).
- **Expected Result:**
  - Cả 2 trường hợp phải trả **`409 Conflict`** (hoặc **`400 Bad Request`**) theo schema `{ "error": "Mã giảm giá đã tồn tại" }`, **không** trả `500` và **không** chứa chuỗi `SQLITE_CONSTRAINT`.
  - Với `TC38b/c`: Không tạo thêm bản ghi trùng lặp trong DB (`couponExists: false`).
- **Actual Result:**
  - **Trường hợp A (`TC19`, `TC20`, `TC21`, `TC30`, `TC32`):** Trả **`500 Internal Server Error`** kèm nội dung rò rỉ chi tiết schema SQLite:
    ```json
    {"error":"SQLITE_CONSTRAINT: UNIQUE constraint failed: coupons.code"}
    ```
  - **Trường hợp B (`TC38b`, `TC38c`):** Trả **`200 OK`** `{"message":"Coupon created","id":...}` và chèn thêm cả `"fr17_post_tc38_dup"` lẫn `" FR17_POST_TC38_DUP "` vào bảng `coupons` (DB check `expected=false, actual=true`).
- **Root Cause (`eshop-sut/backend/server.js` & `database.js`):**
  - `server.js:477`: `if (err) return res.status(500).json({ error: err.message });` — chuyển thẳng lỗi SQLite ra HTTP `500` và không phân biệt `SQLITE_CONSTRAINT`.
  - `server.js:469` & `database.js:31`: Không chuẩn hóa `code.trim().toUpperCase()` trước khi lưu, trong khi `UNIQUE` mặc định của SQLite phân biệt chữ hoa/thường và khoảng trắng.
- **Suggested Fix:** Chuẩn hóa `const normalizedCode = code.trim().toUpperCase();` trước khi `INSERT`, dùng `COLLATE NOCASE` cho cột `code`, và bắt mã lỗi `err.code === "SQLITE_CONSTRAINT"` để trả `409 Conflict` (`{ "error": "Coupon code already exists" }`) thay vì lộ `err.message`.
- **GitHub Issue & Evidence:** [Issue #22](https://github.com/quocthaiLN/software-testing-hw06/issues/22) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR17-06` — `DELETE /api/admin/coupons/:id` bỏ qua `this.changes === 0` và thiếu kiểm tra `:id` (Double-DELETE & mọi `:id` không hợp lệ đều trả `200 OK`)

- **Severity / Priority:** High / P1
- **Category:** Functional, State Transition (Idempotency) & Input Validation (`SEC-04`, `SEC-05`)
- **Endpoint:** `DELETE /api/admin/coupons/:id`
- **Violated Specification:**
  - `eshop-sut/api_specification.md §6.4` & `FR-17`: Xóa coupon theo `:id` số nguyên dương. Phải trả `400 Bad Request` khi `:id` sai định dạng và `404 Not Found` khi không tìm thấy coupon tương ứng (hoặc coupon đã bị xóa trước đó).
- **Detected By:** AI-generated (`FR17-DEL-TC06`–`TC11`, `TC20`, `TC28`, `TC29`, `TC32`) + **Student-Extended (`FR17-DEL-TC37`, `TC38a–d`, `TC39`)**.
- **Steps to Reproduce:**
  1. **ID không tồn tại:** Gửi `DELETE /api/admin/coupons/999999` (`TC06`), `888888` (`TC20`), `2147483647` (`TC11`), `777777` (`TC32`).
  2. **Double-DELETE thực sự trên cùng một ID (`FR17-DEL-TC37`):** Seed coupon `FR17_DEL_TC37` → gọi `DELETE /api/admin/coupons/<id>` lần 1 (`TC37a`, Active → Deleted) → gọi lại `DELETE /api/admin/coupons/<id>` lần 2 (`TC37b`, Deleted → Delete Again).
  3. **BVA & kiểu dữ liệu `:id` không hợp lệ:** `:id = 0` (`TC07`), `-1` (`TC08`), `"abc"` (`TC09`), `"1.5"` (`TC10`), `99999999999999999999` (`TC38a`), `1e2` (`TC38b`), `NaN` (`TC38c`), `Infinity` (`TC38d`).
  4. **Parameter Confusion & Security Payloads:** Truyền mã `code` thay vì `:id` (`DELETE /api/admin/coupons/FR17_DEL_TC39` — `TC39`), SQLi `1%20OR%201=1` (`TC28`), XSS `%3Cscript%3Ealert(1)%3C%2Fscript%3E` (`TC29`).
- **Expected Result:**
  - ID không tồn tại & Double-DELETE lần 2 (`TC06`, `TC11`, `TC20`, `TC32`, `TC37b`): **`404 Not Found`** (`{ "error": "Coupon not found" }`).
  - `:id` sai định dạng (`TC07`–`TC10`, `TC28`, `TC29`, `TC38a–d`, `TC39`): **`400 Bad Request`** (hoặc `404` với biên số nguyên không tồn tại) theo schema `apiError`.
- **Actual Result:**
  - **Toàn bộ 13/13 test cases (16 request biến thể) đều trả `200 OK` với body `{"message":"Coupon deleted"}`** bất kể không có dòng nào bị xóa trong DB:
    - `FR17-DEL-TC37`: Lần 1 trả `200 OK`, lần 2 trên đúng ID đã xóa **vẫn trả `200 OK`** (`statuses=[200, 200]`).
    - `FR17-DEL-TC38`: Cả 4 biến thể `99999999999999999999`, `1e2`, `NaN`, `Infinity` đều trả `200 OK` (`statuses=[200,200,200,200]`).
    - `FR17-DEL-TC39`: Truyền mã code `FR17_DEL_TC39` trả `200 OK` (dù coupon vẫn còn trong DB — gây hiểu lầm nghiêm trọng cho client rằng mã đã được xóa).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 483–488:
    ```js
    app.delete("/api/admin/coupons/:id", authenticateToken, (req, res) => {
      db.run("DELETE FROM coupons WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Coupon deleted" });
      });
    });
    ```
    Hoàn toàn thiếu validate `req.params.id` là số nguyên dương và bỏ qua thuộc tính `this.changes` của `sqlite3`.
- **Suggested Fix:** Validate `req.params.id` bằng regex `/^[1-9]\d*$/` (và kiểm tra `Number.isSafeInteger(Number(id))`), sau đó kiểm tra `if (this.changes === 0) return res.status(404).json({ error: "Coupon not found" });`.
- **GitHub Issue & Evidence:** [Issue #23](https://github.com/quocthaiLN/software-testing-hw06/issues/23) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR17-07` — Xóa coupon đã được sử dụng để lại bản ghi mồ côi (`Orphaned Records`) trong bảng `coupon_usage`

- **Severity / Priority:** High / P1
- **Category:** Database Referential Integrity & State Transition
- **Endpoint:** `DELETE /api/admin/coupons/:id`
- **Violated Specification:**
  - `eshop-sut/README.md §6 (FR-17)` & nguyên tắc toàn vẹn tham chiếu cơ sở dữ liệu: Khi xóa một mã giảm giá, không được để lại dữ liệu mồ côi (`coupon_usage.coupon_id` trỏ tới bản ghi không còn tồn tại trong `coupons`).
- **Detected By:** **Student-Extended (AI bỏ sót)** (`FR17-DEL-TC36` — API PASS `200 OK`, DB Post-Check FAIL).
- **Steps to Reproduce:**
  1. Seed coupon `FR17_DEL_TC36` (`max_uses_per_user = 2`) kèm `2` bản ghi sử dụng trong `coupon_usage` cho user `fr17_del_tc36_u1@fr17test.local`.
  2. Gửi `DELETE http://localhost:3000/api/admin/coupons/<id_FR17_DEL_TC36>` với JWT Admin hợp lệ.
  3. Truy vấn SQLite: `SELECT COUNT(*) FROM coupon_usage WHERE user_id = <u1_id>` và kiểm tra `coupons`.
- **Expected Result:**
  - API trả `200 OK`, bản ghi trong `coupons` bị xóa (`couponExists: false`) **và** các bản ghi phụ thuộc trong `coupon_usage` được dọn sạch qua `ON DELETE CASCADE` hoặc transaction (`usageCountByUser = 0`).
- **Actual Result:**
  - API trả `200 OK` và xóa dòng trong `coupons`, nhưng DB Post-Check phát hiện **còn nguyên `2` bản ghi mồ côi trong `coupon_usage`** (`usageCountByUser:fr17_del_tc36_u1@fr17test.local: expected=0, actual=2`).
- **Root Cause (`eshop-sut/backend/database.js` & `server.js`):**
  - `database.js:5–11, 41–46`: Không bật `PRAGMA foreign_keys = ON` và bảng `coupon_usage` không khai báo `FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE CASCADE`.
  - `server.js:484`: Chỉ chạy `DELETE FROM coupons WHERE id = ?` mà không xóa các dòng liên quan trong `coupon_usage` trong cùng một transaction.
- **Suggested Fix:** Bật `db.run("PRAGMA foreign_keys = ON")` khi kết nối SQLite, bổ sung `FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE CASCADE` vào DDL `coupon_usage`, hoặc chạy tuần tự `DELETE FROM coupon_usage WHERE coupon_id = ?` và `DELETE FROM coupons WHERE id = ?` trong transaction.
- **GitHub Issue & Evidence:** [Issue #24](https://github.com/quocthaiLN/software-testing-hw06/issues/24) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR17-08` — Gửi Malformed JSON hoặc `Content-Type: text/plain` tới `POST /api/admin/coupons` trả `400`/`500` kèm Express `text/html` Stack Trace

- **Severity / Priority:** Medium / P2
- **Category:** Security (`SEC-01`) & Protocol Robustness
- **Endpoint:** `POST /api/admin/coupons`
- **Violated Specification:**
  - `eshop-sut/README.md §9 (SEC-01)` & REST JSON API Protocol: Mọi phản hồi lỗi phải trả về `Content-Type: application/json` với định dạng `{ "error": string }`, không được trả trang HTML mặc định của Express làm lộ stack trace và đường dẫn mã nguồn server.
- **Detected By:** **Student-Extended (AI bỏ sót)** (`FR17-POST-TC40` — biến thể `TC40a`, `TC40b`).
- **Steps to Reproduce:**
  1. **`FR17-POST-TC40a` (Malformed JSON):** Gửi `POST http://localhost:3000/api/admin/coupons` với JWT Admin hợp lệ, `Content-Type: application/json` và raw body hỏng cú pháp `{"code":`.
  2. **`FR17-POST-TC40b` (`Content-Type: text/plain`):** Gửi `POST http://localhost:3000/api/admin/coupons` với JWT Admin hợp lệ, `Content-Type: text/plain` và raw body `code=FR17_POST_TC40_PLAIN`.
- **Expected Result:**
  - `TC40a`: Trả **`400 Bad Request`** với `Content-Type: application/json` và body `{ "error": "Invalid JSON payload" }`.
  - `TC40b`: Trả **`400 Bad Request`** hoặc **`415 Unsupported Media Type`** với `Content-Type: application/json` và body `{ "error": "..." }`.
- **Actual Result:**
  - `TC40a`: Trả `400` với `Content-Type: text/html; charset=utf-8` kèm HTML Stack Trace lộ đường dẫn server: `<pre>SyntaxError: Unexpected end of JSON input<br> ... at parse (/home/.../eshop-sut/backend/...)`.
  - `TC40b`: Crash **`500 Internal Server Error`** với `Content-Type: text/html; charset=utf-8` và HTML Stack Trace: `<pre>TypeError: Cannot destructure property &#39;code&#39; of &#39;req.body&#39; as it is undefined.<br> at /home/.../eshop-sut/backend/server.js:...`.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 12 (`app.use(bodyParser.json())`): không có Express error-handling middleware `(err, req, res, next)` để bắt `SyntaxError` của `body-parser`.
  - Dòng 458–465: destructuring trực tiếp `const { code, ... } = req.body;` mà không kiểm tra `req.body` là object hợp lệ (khi `Content-Type: text/plain`, `req.body` là `undefined`).
- **Suggested Fix:** Bổ sung JSON error-handling middleware sau `bodyParser.json()`, kiểm tra `req.is("application/json")` trả `415`, và bảo vệ `const body = req.body && typeof req.body === "object" ? req.body : {};`.
- **GitHub Issue & Evidence:** [Issue #25](https://github.com/quocthaiLN/software-testing-hw06/issues/25) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR17-09` — Thiếu Security/Cache Headers (`Cache-Control: no-store`, `X-Content-Type-Options: nosniff`) & Route/Method không hợp lệ trả Express HTML `404`

- **Severity / Priority:** Low / P3
- **Category:** Security Headers (`SEC-07`) & Protocol Consistency
- **Endpoints:** `GET /api/coupons`, `DELETE /api/admin/coupons/:id`
- **Violated Specification:**
  - `eshop-sut/README.md §9 (SEC-01, SEC-07)` & OWASP API Security: Dữ liệu quản trị nhạy cảm phải thiết lập header chống lưu đệm (`Cache-Control: no-store`) và chống MIME-sniffing (`X-Content-Type-Options: nosniff`); mọi phương thức/đường dẫn API không hợp lệ phải trả về lỗi JSON chuẩn (`405`/`404`) thay vì trang HTML mặc định của Express.
- **Detected By:** **Student-Extended (AI bỏ sót)** (`FR17-GET-TC40` — `TC40a/b`; `FR17-DEL-TC40` — `TC40a`).
- **Steps to Reproduce:**
  1. **`FR17-GET-TC40a`:** Gửi `GET http://localhost:3000/api/coupons` với JWT Admin hợp lệ và kiểm tra response headers.
  2. **`FR17-GET-TC40b`:** Gửi `PUT http://localhost:3000/api/coupons` (HTTP method không được hỗ trợ) với JWT Admin hợp lệ.
  3. **`FR17-DEL-TC40a`:** Gửi `DELETE http://localhost:3000/api/admin/coupons/` (thiếu path parameter `:id`) với JWT Admin hợp lệ.
- **Expected Result:**
  - `TC40a`: Response `200 OK` phải chứa `Cache-Control: no-store` và `X-Content-Type-Options: nosniff`.
  - `TC40b` & `TC40a (DEL)`: Trả `405 Method Not Allowed` / `404 Not Found` (hoặc `400`) với `Content-Type: application/json` và body `{ "error": string }`.
- **Actual Result:**
  - `FR17-GET-TC40a`: Response `200 OK` **thiếu cả 2 header** `Cache-Control: no-store` và `X-Content-Type-Options: nosniff`.
  - `FR17-GET-TC40b`: Trả `404` với `Content-Type: text/html; charset=utf-8` (`<!DOCTYPE html>...Cannot PUT /api/coupons...`).
  - `FR17-DEL-TC40a`: Trả `404` với `Content-Type: text/html; charset=utf-8` (`<!DOCTYPE html>...Cannot DELETE /api/admin/coupons/...`).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Ứng dụng không sử dụng `helmet` hoặc middleware thiết lập security/cache headers cho các route `/api/*`, và không có JSON catch-all 404/405 handler ở cuối file `server.js`.
- **Suggested Fix:** Thêm middleware thiết lập `res.set("X-Content-Type-Options", "nosniff")` và `res.set("Cache-Control", "no-store")` cho các API quản trị, cùng catch-all JSON handler `app.use("/api", (req, res) => res.status(404).json({ error: "Endpoint or method not found" }));`.
- **GitHub Issue & Evidence:** [Issue #26](https://github.com/quocthaiLN/software-testing-hw06/issues/26) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)
