# Bug Reports — API 2 (`FR-09`: Discount Coupons / Mã Giảm Giá)

- **Feature / Endpoints:** `FR-09: Mã Giảm Giá (Coupon)` — `POST /api/apply-coupon` & `POST /api/coupon-usage`
- **SUT:** EShop Backend (`eshop-sut/backend/server.js`, `http://localhost:3000`)
- **Test Execution Evidence:**
  - Aggregated JSON (80/80 TCs): [`submission/tests/fr09/results/fr09-testcases-results.json`](../tests/fr09/results/fr09-testcases-results.json)
  - Raw Newman JSON: [`submission/tests/fr09/results/fr09-newman-raw.json`](../tests/fr09/results/fr09-newman-raw.json)
  - Postman Collection & Environment: [`FR09-Discount-Coupons.postman_collection.json`](../tests/fr09/FR09-Discount-Coupons.postman_collection.json) & [`EShop-Local-FR09.postman_environment.json`](../tests/fr09/EShop-Local-FR09.postman_environment.json)
  - Postman GUI Evidence Screenshots: [`fr09-collection-postman.png`](../evidences/fr09-collection-postman.png), [`fr09-env-postman.png`](../evidences/fr09-env-postman.png), [`fr09-result-postman.png`](../evidences/fr09-result-postman.png)
- **GitHub Issues Tracker:** `https://github.com/quocthaiLN/software-testing-hw06/issues` (`#7`–`#17`, ảnh minh chứng: [`github-issue-overview.png`](../evidences/github-issue-overview.png))

---

## Bảng Tổng Hợp Lỗi FR-09

| Bug ID | Tiêu đề ngắn gọn | Endpoint | Mức độ | Phân loại | Đặc tả vi phạm | Phát hiện bởi (Nguồn) | Mã Test Cases FAIL (35 TCs) | Trạng thái GitHub Issue |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **`BUG-FR09-01`** | Sai công thức tính giảm giá loại `percent` (`total * (1 - discount_value)` thay vì `total * discount_value / 100`), sinh `discount_amount` âm và phóng đại `final_amount` | `POST /api/apply-coupon` | **Critical** | Functional & Schema | `FR-09`, `api_specification.md §5.1` | AI-generated + Human-audited | `FR09-AC-TC01`, `TC09`, `TC10`, `TC12`, `TC31` (5) | [Issue #7](https://github.com/quocthaiLN/software-testing-hw06/issues/7) |
| **`BUG-FR09-02`** | Sai toán tử điều kiện `C3` (`total_amount > min_order_amount` thay vì `>=`), từ chối đơn hàng đúng bằng ngưỡng tối thiểu (`300,000 = 300,000` và `0 = 0`) | `POST /api/apply-coupon` | **High** | Functional (BVA) | `FR-09 (C3)` | AI-generated + **Student-Extended** | `FR09-AC-TC08`, `FR09-AC-TC37` (`TC37b`) (2) | [Issue #8](https://github.com/quocthaiLN/software-testing-hw06/issues/8) |
| **`BUG-FR09-03`** | Cho phép `final_amount` âm khi mã `fixed` có `discount_value > total_amount` (`-50,000 ₫`) thay vì chặn sàn về `0` | `POST /api/apply-coupon` | **High** | Functional & Schema | `FR-09`, `api_specification.md §5.1` | AI-generated + Human-audited | `FR09-AC-TC13` (1) | [Issue #9](https://github.com/quocthaiLN/software-testing-hw06/issues/9) |
| **`BUG-FR09-04`** | Thiếu middleware xác thực JWT (`authenticateToken`), cho phép gọi `POST /api/apply-coupon` không cần đăng nhập hoặc dùng JWT sai chữ ký / hết hạn | `POST /api/apply-coupon` | **Critical** | Security (`SEC-02`) | `FR-09 (C4)`, `SEC-02` | AI-generated + Human-audited | `FR09-AC-TC23`, `TC24`, `TC25` (3) | [Issue #10](https://github.com/quocthaiLN/software-testing-hw06/issues/10) |
| **`BUG-FR09-05`** | Lỗ hổng IDOR & Bypass giới hạn lượt dùng `C5`: tin cậy `req.body.user_id` thay vì `req.user.id` từ JWT và bỏ qua kiểm tra `C5` khi bỏ trống `user_id` | `POST /api/apply-coupon` | **Critical** | Security (IDOR / Access Control) | `FR-09 (C4, C5)`, `SEC-02` | AI-generated + Human-audited | `FR09-AC-TC26`, `TC27` (2) | [Issue #11](https://github.com/quocthaiLN/software-testing-hw06/issues/11) |
| **`BUG-FR09-06`** | Không chuẩn hóa `code` (chữ hoa/thường & khoảng trắng đầu/cuối) khiến mã hợp lệ dạng `" fr09_ac_tc36 "` bị từ chối `404` | `POST /api/apply-coupon` | **Low** | Functional (Normalization) | `FR-09 (C1)` | **Student-Extended (AI bỏ sót)** | `FR09-AC-TC36` (1) | [Issue #12](https://github.com/quocthaiLN/software-testing-hw06/issues/12) |
| **`BUG-FR09-07`** | Sai thứ tự ưu tiên thông báo lỗi khi vi phạm đồng thời `C2` (hết hạn) + `C3` (chưa đủ ngưỡng): kiểm tra `C3` trước `C2` | `POST /api/apply-coupon` | **Medium** | Functional (Decision Table) | `FR-09 (C2, C3)` | **Student-Extended (AI bỏ sót)** | `FR09-AC-TC38` (1) | [Issue #13](https://github.com/quocthaiLN/software-testing-hw06/issues/13) |
| **`BUG-FR09-08`** | Gửi Malformed JSON, `Content-Type: text/plain` hoặc body rỗng gây crash `500 Internal Server Error` và rò rỉ Express HTML Stack Trace | Cả 2 API (`apply-coupon`, `coupon-usage`) | **Medium** | Security & Protocol Robustness | `SEC-01`, REST JSON Protocol | **Student-Extended (AI bỏ sót)** | `FR09-AC-TC40` (`40a/40b`), `FR09-CU-TC39` (`39a/39b`) (2) | [Issue #14](https://github.com/quocthaiLN/software-testing-hw06/issues/14) |
| **`BUG-FR09-09`** | `POST /api/coupon-usage` hoàn toàn không kiểm tra tính hợp lệ/tồn tại/kiểu dữ liệu của `coupon_id`, chấp nhận mọi dữ liệu rác và chèn vào bảng `coupon_usage` | `POST /api/coupon-usage` | **Critical** | Input Validation & Data Integrity | `FR-09 (C1, C2)`, `SEC-04`, `SEC-05` | AI-generated + **Student-Extended** | `FR09-CU-TC04`–`TC12`, `TC28`, `TC29`, `TC34`, `TC37` (13) | [Issue #15](https://github.com/quocthaiLN/software-testing-hw06/issues/15) |
| **`BUG-FR09-10`** | `POST /api/coupon-usage` không kiểm soát giới hạn lượt dùng `max_uses_per_user` (`C5`) cả tuần tự lẫn đồng thời (Race Condition TOCTOU 5/5 requests song song thành công) | `POST /api/coupon-usage` | **Critical** | Functional (State Transition & Concurrency) | `FR-09 (C5)` | AI-generated + **Student-Extended** | `FR09-CU-TC14`, `TC17`, `TC19`, `TC36` (4) | [Issue #16](https://github.com/quocthaiLN/software-testing-hw06/issues/16) |
| **`BUG-FR09-11`** | `POST /api/coupon-usage` chấp nhận Orphaned JWT (user đã bị xóa / không tồn tại `id=999999`) và chèn bản ghi mồ côi vào `coupon_usage` | `POST /api/coupon-usage` | **High** | Security & Data Integrity (`SEC-02`) | `FR-09 (C4)`, `SEC-02` | **Student-Extended (AI bỏ sót)** | `FR09-CU-TC38` (1) | [Issue #17](https://github.com/quocthaiLN/software-testing-hw06/issues/17) |

> **Thống kê nguồn phát hiện:** Tổng cộng **11 bugs thực tế** trên `FR-09` (bao phủ 100% **35/80 test cases FAIL**: `16/40` ở `POST /api/apply-coupon` và `19/40` ở `POST /api/coupon-usage`):
> - **4 bugs** phát hiện bởi bộ AI-generated + Human-audited (`BUG-FR09-01`, `BUG-FR09-03`, `BUG-FR09-04`, `BUG-FR09-05`).
> - **3 bugs** được AI phát hiện ở mức cơ bản và **Student-Extended mở rộng phát hiện thêm các biến thể nghiêm trọng** (`BUG-FR09-02` biên `0=0`, `BUG-FR09-09` ép kiểu ngầm `true`/`[1]`/`"1"`, `BUG-FR09-10` Race Condition TOCTOU đồng thời).
> - **4 bugs** **chỉ phát hiện được nhờ bộ Student-Extended mà AI ban đầu bỏ sót hoàn toàn** (`BUG-FR09-06`, `BUG-FR09-07`, `BUG-FR09-08`, `BUG-FR09-11`).

---

## Chi Tiết Từng Bug Report

### `BUG-FR09-01` — Sai công thức tính giảm giá loại `percent` (`total * (1 - discount_value)` thay vì `total * discount_value / 100`), sinh `discount_amount` âm và phóng đại `final_amount`

- **Severity / Priority:** Critical / P0
- **Category:** Functional (Calculation Logic) & JSON Schema Violation
- **Endpoint:** `POST /api/apply-coupon`
- **Violated Specification:**
  - `eshop-sut/README.md` (`FR-09`): Loại `percent` phải tính `discount_amount = total × discount_value / 100`, `final_amount = total - discount_amount`.
  - `eshop-sut/api_specification.md §5.1`: `discount_amount` và `final_amount` phải là số không âm (`>= 0`).
- **Detected By:** AI-generated + Human-audited (`FR09-AC-TC01`, `FR09-AC-TC09`, `FR09-AC-TC10`, `FR09-AC-TC12`, `FR09-AC-TC31`).
- **Steps to Reproduce:**
  1. Khởi động backend SUT (`http://localhost:3000`) và seed dữ liệu: `node submission/tests/fr09/fr09-db-manager.js seed --tc FR09-AC-TC01`.
  2. Gửi `POST http://localhost:3000/api/apply-coupon` với header `X-Student-Id: 23120352`, `Content-Type: application/json`, `Authorization: Bearer <valid_jwt>` và body:
     ```json
     { "code": "FR09_AC_TC01", "total_amount": 500000, "user_id": "<userId>" }
     ```
     (trong đó mã `FR09_AC_TC01` có `type = 'percent'`, `discount_value = 10`, `min_order_amount = 100000`).
  3. Lặp lại với `FR09-AC-TC09` (`total = 300,001`, `10%`), `FR09-AC-TC10` (`total = 1,000`, `1%`), `FR09-AC-TC12` (`total = 250,000`, `100%`) và `FR09-AC-TC31` (`total = 500,000`, `20%`).
- **Expected Result:**
  - `FR09-AC-TC01` (`500,000 × 10%`): `discount_amount = 50000`, `final_amount = 450000`.
  - `FR09-AC-TC09` (`300,001 × 10%`): `discount_amount ∈ [30000, 30000.1]`, `final_amount ≈ 270001`.
  - `FR09-AC-TC10` (`1,000 × 1%`): `discount_amount = 10`, `final_amount = 990`.
  - `FR09-AC-TC12` (`250,000 × 100%`): `discount_amount = 250000`, `final_amount = 0`.
  - `FR09-AC-TC31` (`500,000 × 20%`): `discount_amount = 100000`, `final_amount = 400000`.
- **Actual Result:**
  - `FR09-AC-TC01`: `discount_amount = -4500000`, `final_amount = 5000000` (tăng giá đơn hàng gấp **10 lần** thay vì giảm 10%).
  - `FR09-AC-TC09`: `discount_amount = -2700009` (vi phạm schema `minimum: 0`).
  - `FR09-AC-TC10`: `discount_amount = 0`, `final_amount = 1000` (do `1 - 1 = 0`, khách không được giảm đồng nào).
  - `FR09-AC-TC12`: `discount_amount = -24750000`, `final_amount = 25000000` (tăng giá gấp **100 lần**).
  - `FR09-AC-TC31`: `discount_amount = -9500000`, `final_amount = 10000000` (vi phạm JSON Schema `applyCouponSuccess200`).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 399–401 (nhánh có `user_id`) và dòng 419–421 (nhánh không có `user_id`):
    ```js
    discount_amount = Math.floor(total_amount * (1 - coupon.discount_value));
    ```
    Công thức viết sai cả dấu lẫn thiếu chia `100` (khi `discount_value > 1` thì `1 - discount_value` luôn âm, khiến `total_amount - discount_amount` tăng vọt).
- **Suggested Fix:** Đổi cả hai nhánh thành:
  ```js
  discount_amount = Math.floor((total_amount * coupon.discount_value) / 100);
  ```
- **GitHub Issue & Evidence:** [Issue #7](https://github.com/quocthaiLN/software-testing-hw06/issues/7) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-02` — Sai toán tử điều kiện `C3` (`total_amount > min_order_amount` thay vì `>=`), từ chối đơn hàng đúng bằng ngưỡng tối thiểu

- **Severity / Priority:** High / P1
- **Category:** Functional / Boundary Value Analysis (`FR-09 C3`)
- **Endpoint:** `POST /api/apply-coupon`
- **Violated Specification:**
  - `eshop-sut/README.md` (`FR-09`, Điều kiện `C3`): *"Tổng đơn hàng `>=` (lớn hơn hoặc bằng) `min_order_amount`."*
- **Detected By:** AI-generated (`FR09-AC-TC08`) + **Student-Extended (`FR09-AC-TC37` — biến thể `TC37b`)**.
- **Steps to Reproduce:**
  1. **Trường hợp A (`FR09-AC-TC08`):** Seed mã `FR09_AC_TC08` (`type = 'fixed'`, `discount_value = 50000`, `min_order_amount = 300000`) và gửi `POST /api/apply-coupon` với `"total_amount": 300000`.
  2. **Trường hợp B (`FR09-AC-TC37b`):** Seed mã `FR09_AC_TC37` (`type = 'percent'`, `discount_value = 10`, `min_order_amount = 0`) và gửi `POST /api/apply-coupon` với `"total_amount": 0`.
- **Expected Result:**
  - `FR09-AC-TC08`: `300,000 >= 300,000` thỏa điều kiện `C3` → trả **`200 OK`** với `discount_amount = 50000`, `final_amount = 250000`.
  - `FR09-AC-TC37b`: `0 >= 0` thỏa điều kiện `C3` → trả **`200 OK`** với `discount_amount = 0`, `final_amount = 0`.
- **Actual Result:**
  - `FR09-AC-TC08`: Trả **`400 Bad Request`**: `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 300,000 ₫ để áp dụng mã này"}`.
  - `FR09-AC-TC37b`: Trả **`400 Bad Request`**: `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 0 ₫ để áp dụng mã này"}`.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 379: `if (total_amount > coupon.min_order_amount)` dùng toán tử so sánh nghiêm ngặt `>` thay vì `>=`.
- **Suggested Fix:** Kiểm tra `typeof total_amount === "number" && Number.isFinite(total_amount) && total_amount >= 0` trước, sau đó đổi dòng 379 thành `if (total_amount >= coupon.min_order_amount)`.
- **GitHub Issue & Evidence:** [Issue #8](https://github.com/quocthaiLN/software-testing-hw06/issues/8) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-03` — Cho phép `final_amount` âm khi mã `fixed` có `discount_value > total_amount`

- **Severity / Priority:** High / P1
- **Category:** Functional (Output Boundary) & JSON Schema Violation
- **Endpoint:** `POST /api/apply-coupon`
- **Violated Specification:**
  - `eshop-sut/README.md` (`FR-09`) & `eshop-sut/api_specification.md §5.1`: Tổng tiền thanh toán sau giảm (`final_amount`) không được nhỏ hơn `0` (phải chặn sàn tại `0`, tức `discount_amount = Math.min(coupon.discount_value, total_amount)`).
- **Detected By:** AI-generated + Human-audited (`FR09-AC-TC13`).
- **Steps to Reproduce:**
  1. Seed mã `FR09_AC_TC13` (`type = 'fixed'`, `discount_value = 150000`, `min_order_amount = 50000`).
  2. Gửi `POST http://localhost:3000/api/apply-coupon` với `"total_amount": 100000`.
- **Expected Result:**
  - Trả **`200 OK`** với `final_amount = 0` (`>= 0`, `discount_amount` tối đa bằng `100000`) và khớp JSON Schema `applyCouponSuccess200`.
- **Actual Result:**
  - Trả **`200 OK`** với `discount_amount = 150000` và **`final_amount = -50000`** (số tiền thanh toán âm, vi phạm JSON Schema `minimum: 0` trên `final_amount`).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 403–406 & 423–425:
    ```js
    discount_amount = coupon.discount_value;
    const final_amount = total_amount - discount_amount;
    ```
    Không chặn `discount_amount` không vượt quá `total_amount` và không chặn `Math.max(0, total_amount - discount_amount)`.
- **Suggested Fix:** Áp dụng `discount_amount = Math.min(discount_amount, total_amount); const final_amount = Math.max(0, total_amount - discount_amount);`.
- **GitHub Issue & Evidence:** [Issue #9](https://github.com/quocthaiLN/software-testing-hw06/issues/9) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-04` — `POST /api/apply-coupon` thiếu middleware xác thực JWT (`authenticateToken`), vi phạm điều kiện `C4` và `SEC-02`

- **Severity / Priority:** Critical / P0
- **Category:** Security (`SEC-02`) & Functional (`FR-09 C4`)
- **Endpoint:** `POST /api/apply-coupon`
- **Violated Specification:**
  - `eshop-sut/README.md` (`FR-09`, Điều kiện `C4`): *"Người dùng phải có JWT Token hợp lệ."*
  - `eshop-sut/README.md §9 (SEC-02)`: *"Các API có tính bảo mật phải yêu cầu JWT Token hợp lệ."*
- **Detected By:** AI-generated + Human-audited (`FR09-AC-TC23`, `FR09-AC-TC24`, `FR09-AC-TC25`).
- **Steps to Reproduce:**
  1. Seed dữ liệu cho `FR09-AC-TC23`, `TC24`, `TC25`.
  2. Gửi 3 request `POST http://localhost:3000/api/apply-coupon` với mã hợp lệ:
     - `FR09-AC-TC23`: **Không gửi** header `Authorization`.
     - `FR09-AC-TC24`: Gửi JWT bị sửa chữ ký (**invalid signature**).
     - `FR09-AC-TC25`: Gửi JWT đã **hết hạn** (`exp` trong quá khứ).
- **Expected Result:**
  - `FR09-AC-TC23`: Trả **`401 Unauthorized`** (`{ "error": "Unauthorized" }`).
  - `FR09-AC-TC24`, `FR09-AC-TC25`: Trả **`401 Unauthorized`** hoặc **`403 Forbidden`** (`{ "error": "Forbidden" }`).
- **Actual Result:**
  - Cả 3 trường hợp đều trả **`200 OK`** kèm `{"success":true,"coupon_id":...,"discount_amount":50000,"final_amount":450000,"message":"Áp dụng thành công! Giảm 50,000 ₫"}` — bất kỳ client ẩn danh nào cũng có thể dò và áp dụng mã giảm giá.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 363: `app.post("/api/apply-coupon", (req, res) => {` **không gắn middleware `authenticateToken`** (khác với `app.post("/api/coupon-usage", authenticateToken, ...)` ở dòng 444).
- **Suggested Fix:** Gắn `authenticateToken` vào route: `app.post("/api/apply-coupon", authenticateToken, (req, res) => {`.
- **GitHub Issue & Evidence:** [Issue #10](https://github.com/quocthaiLN/software-testing-hw06/issues/10) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-05` — Lỗ hổng IDOR & Bypass điều kiện `C5`: tin cậy `req.body.user_id` từ client và bỏ qua kiểm tra lượt dùng khi thiếu `user_id`

- **Severity / Priority:** Critical / P0
- **Category:** Security (Broken Object Level Authorization / IDOR) & Functional (`FR-09 C5`)
- **Endpoint:** `POST /api/apply-coupon`
- **Violated Specification:**
  - `eshop-sut/README.md` (`FR-09`, Điều kiện `C4`, `C5`) & `SEC-02`: Danh tính người dùng để kiểm tra số lần đã dùng (`usage_count < max_uses_per_user`) phải lấy từ JWT đã xác thực (`req.user.id`), không được cho phép client tự truyền hoặc bỏ trống `user_id` để qua mặt `C5`.
- **Detected By:** AI-generated + Human-audited (`FR09-AC-TC26`, `FR09-AC-TC27`).
- **Steps to Reproduce:**
  1. **Bypass bằng cách bỏ trống `user_id` (`FR09-AC-TC26`):** Seed User A đã dùng hết lượt (`1/1`) mã `FR09_AC_TC26` (`max_uses_per_user = 1`). Gửi `POST /api/apply-coupon` kèm JWT của User A nhưng body chỉ có `{ "code": "FR09_AC_TC26", "total_amount": 500000 }` (không gửi `user_id`).
  2. **IDOR giả mạo `user_id` người khác (`FR09-AC-TC27`):** Seed User A đã dùng hết lượt (`1/1`) và User B chưa dùng (`0/1`) mã `FR09_AC_TC27`. Gửi `POST /api/apply-coupon` kèm JWT của **User A** nhưng truyền `"user_id": <User B's ID>` trong body.
- **Expected Result:**
  - `FR09-AC-TC26`: Hệ thống xác định người dùng từ `req.user.id` (User A, `1/1`) và chặn với **`400 Bad Request`** (đã đạt giới hạn).
  - `FR09-AC-TC27`: Hệ thống bỏ qua/từ chối `body.user_id` giả mạo (hoặc trả **`403 Forbidden`** / **`400 Bad Request`** vì User A đã dùng `1/1`).
- **Actual Result:**
  - `FR09-AC-TC26`: Trả **`200 OK`** (`discount_amount = 50000`, `final_amount = 450000`) — qua mặt hoàn toàn giới hạn `C5` chỉ bằng cách xóa trường `user_id`.
  - `FR09-AC-TC27`: Trả **`200 OK`** (`discount_amount = 50000`, `final_amount = 450000`) — User A dùng danh tính User B để kiểm tra lượt dùng thành công.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 364: Lấy `user_id` trực tiếp từ `req.body` thay vì `req.user.id`.
  - Dòng 386–433: Nhánh `if (user_id) { ... } else { /* bỏ qua hẳn SELECT COUNT(*) coupon_usage */ }` cho phép bỏ qua hoàn toàn kiểm tra `C5` khi `user_id` không được gửi.
- **Suggested Fix:** Sau khi gắn `authenticateToken`, luôn dùng `const userId = req.user.id;` (bỏ qua `req.body.user_id` hoặc từ chối `403` nếu `req.body.user_id && req.body.user_id !== req.user.id`) và xóa nhánh `else` bỏ qua `C5`.
- **GitHub Issue & Evidence:** [Issue #11](https://github.com/quocthaiLN/software-testing-hw06/issues/11) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-06` — Không chuẩn hóa `code` (chữ hoa/thường & khoảng trắng đầu/cuối) trên `POST /api/apply-coupon`

- **Severity / Priority:** Low / P3
- **Category:** Functional / Input Normalization (`FR-09 C1`) — **Lỗi AI bỏ sót, Student-Extended phát hiện**
- **Endpoint:** `POST /api/apply-coupon`
- **Violated Specification:**
  - `eshop-sut/README.md` (`FR-09 C1`) & trải nghiệm checkout thực tế: Mã giảm giá nhập từ người dùng (copy-paste có khoảng trắng thừa hoặc chữ thường) cần được chuẩn hóa (`TRIM` + case-insensitive) trước khi đối chiếu CSDL.
- **Detected By:** **Student-Extended (`FR09-AC-TC36`)** — AI ban đầu bỏ sót do chỉ thử khớp chính xác chuỗi in hoa, chuỗi rỗng `""`, hoặc mã không tồn tại.
- **Steps to Reproduce:**
  1. Seed mã `FR09_AC_TC36` (`type = 'fixed'`, `discount_value = 50000`, `is_active = 1`).
  2. Gửi `POST http://localhost:3000/api/apply-coupon` với `"code": " fr09_ac_tc36 "` (chữ thường kèm khoảng trắng đầu/cuối) và `"total_amount": 500000`.
- **Expected Result:**
  - Hệ thống chuẩn hóa `code` thành `"FR09_AC_TC36"`, khớp bản ghi trong DB và trả **`200 OK`** (`discount_amount = 50000`, `final_amount = 450000`).
- **Actual Result:**
  - Hệ thống trả **`404 Not Found`**: `{"error":"Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"}`.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 370: `SELECT * FROM coupons WHERE code = ? AND is_active = 1` không `.trim()` đầu vào và so sánh phân biệt hoa/thường theo collation `BINARY` mặc định của SQLite.
- **Suggested Fix:** Chuẩn hóa `const normalizedCode = String(code || "").trim().toUpperCase();` và truy vấn bằng `WHERE UPPER(TRIM(code)) = ? AND is_active = 1`.
- **GitHub Issue & Evidence:** [Issue #12](https://github.com/quocthaiLN/software-testing-hw06/issues/12) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-07` — Sai thứ tự ưu tiên lỗi đa điều kiện (`C2` Hết hạn + `C3` Chưa đủ ngưỡng) trên `POST /api/apply-coupon`

- **Severity / Priority:** Medium / P2
- **Category:** Functional / Decision Table Priority (`FR-09 C2, C3`) — **Lỗi AI bỏ sót, Student-Extended phát hiện**
- **Endpoint:** `POST /api/apply-coupon`
- **Violated Specification:**
  - `eshop-sut/README.md` (`FR-09`): Thứ tự điều kiện hợp lệ là `C1` (tồn tại & active) → **`C2` (còn hạn sử dụng)** → **`C3` (đủ ngưỡng đơn hàng)** → `C4`/`C5`. Mã đã hết hạn phải báo lỗi hết hạn trước để không dẫn dụ người dùng mua thêm hàng đạt ngưỡng rồi mới báo mã đã hết hạn.
- **Detected By:** **Student-Extended (`FR09-AC-TC38`)** — AI ban đầu bỏ sót do sinh test theo kiểu cô lập từng điều kiện đơn lẻ (1-way testing).
- **Steps to Reproduce:**
  1. Seed mã `FR09_AC_TC38` có `expired_at = '2020-01-01'` (vi phạm `C2`) và `min_order_amount = 500000`.
  2. Gửi `POST http://localhost:3000/api/apply-coupon` với `"total_amount": 100000` (đồng thời vi phạm `C3`).
- **Expected Result:**
  - Trả **`400 Bad Request`** với thông báo ưu tiên `C2`: `{"error": "Mã giảm giá đã hết hạn"}`.
- **Actual Result:**
  - Trả **`400 Bad Request`** nhưng báo sai lỗi `C3`: `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 500,000 ₫ để áp dụng mã này"}`.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 379–384: Khối `if (total_amount > coupon.min_order_amount)` (`C3`) bọc bên ngoài kiểm tra `if (expiry < now)` (`C2`), khiến `C3` bị kiểm tra trước `C2`.
- **Suggested Fix:** Đưa kiểm tra hạn dùng `C2` (`if (new Date(coupon.expired_at) < new Date()) return res.status(400).json({ error: "Mã giảm giá đã hết hạn" });`) lên **trước** kiểm tra `min_order_amount` (`C3`).
- **GitHub Issue & Evidence:** [Issue #13](https://github.com/quocthaiLN/software-testing-hw06/issues/13) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-08` — Gửi Malformed JSON, `Content-Type: text/plain` hoặc body rỗng gây crash `500` và rò rỉ Express HTML Stack Trace

- **Severity / Priority:** Medium / P2
- **Category:** Security & Protocol Robustness (`SEC-01`) — **Lỗi AI bỏ sót, Student-Extended phát hiện**
- **Endpoint:** `POST /api/apply-coupon` & `POST /api/coupon-usage`
- **Violated Specification:**
  - Chuẩn REST JSON & yêu cầu bảo mật không lộ thông tin nội bộ (`SEC-01`): Mọi lỗi phân tích cú pháp JSON hoặc sai `Content-Type` phải trả về `400 Bad Request` / `415 Unsupported Media Type` dạng `application/json`, tuyệt đối không trả `500 Internal Server Error` kèm HTML stack trace.
- **Detected By:** **Student-Extended (`FR09-AC-TC40`: `40a/40b`, `FR09-CU-TC39`: `39a/39b`)** — AI ban đầu bỏ sót do chỉ gửi payload JSON hợp lệ với `Content-Type: application/json`.
- **Steps to Reproduce:**
  1. **`FR09-AC-TC40a` (Malformed JSON):** Gửi `POST /api/apply-coupon` với `Content-Type: application/json` và raw body vỡ cú pháp `{"code": "FR09_AC_TC40",`.
  2. **`FR09-AC-TC40b` (Wrong Content-Type):** Gửi `POST /api/apply-coupon` với `Content-Type: text/plain` và body `code=FR09_AC_TC40&total_amount=500000`.
  3. **`FR09-CU-TC39a` (Wrong Content-Type):** Gửi `POST /api/coupon-usage` với JWT hợp lệ, `Content-Type: text/plain`, body `coupon_id=1`.
  4. **`FR09-CU-TC39b` (Empty Body):** Gửi `POST /api/coupon-usage` với JWT hợp lệ, không gửi `Content-Type: application/json` và body rỗng `""`.
- **Expected Result:**
  - Cả 4 request trả về **`400 Bad Request`** hoặc **`415 Unsupported Media Type`**, header `Content-Type: application/json`, body `{ "error": "..." }` sạch, không chứa thẻ HTML hay stack trace.
- **Actual Result:**
  - `FR09-AC-TC40a`: Trả `400`, nhưng `Content-Type` là **`text/html; charset=utf-8`** kèm Express HTML Stack Trace (`SyntaxError`).
  - `FR09-AC-TC40b`: Trả **`500 Internal Server Error`** dạng `text/html; charset=utf-8` kèm stack trace: `TypeError: Cannot destructure property 'code' of 'req.body' as it is undefined.`.
  - `FR09-CU-TC39a` & `FR09-CU-TC39b`: Đều trả **`500 Internal Server Error`** dạng `text/html; charset=utf-8` kèm stack trace: `TypeError: Cannot destructure property 'coupon_id' of 'req.body' as it is undefined.`.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 12: Không có global Express error-handling middleware `(err, req, res, next)` sau `bodyParser.json()` để trả JSON khi JSON hỏng cú pháp.
  - Dòng 364 (`const { code, total_amount, user_id } = req.body;`) và dòng 445 (`const { coupon_id } = req.body;`): Destructuring trực tiếp trên `req.body` khi `req.body` là `undefined`.
- **Suggested Fix:**
  1. Dùng destructuring an toàn `const { code, total_amount } = req.body || {};` và `const { coupon_id } = req.body || {};`, đồng thời kiểm tra `req.is("application/json")` (trả `415`/`400` JSON).
  2. Đăng ký global error middleware trả JSON sạch cuối `server.js` (cùng khắc phục đồng thời `BUG-FR02-06`).
- **GitHub Issue & Evidence:** [Issue #14](https://github.com/quocthaiLN/software-testing-hw06/issues/14) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-09` — `POST /api/coupon-usage` hoàn toàn không kiểm tra `coupon_id` (tồn tại, trạng thái `is_active`, hạn dùng `expired_at`, kiểu dữ liệu & ép kiểu ngầm), chèn dữ liệu rác vào CSDL

- **Severity / Priority:** Critical / P0
- **Category:** Input Validation, Data Integrity & Security (`SEC-04`, `SEC-05`)
- **Endpoint:** `POST /api/coupon-usage`
- **Violated Specification:**
  - `eshop-sut/README.md` (`FR-09 C1, C2`) & nguyên tắc toàn vẹn dữ liệu: Chỉ được ghi nhận lượt sử dụng cho `coupon_id` là số nguyên dương (`Number.isInteger(coupon_id) && coupon_id > 0`), tồn tại trong bảng `coupons`, đang hoạt động (`is_active = 1`) và còn hạn sử dụng (`expired_at >= now`).
- **Detected By:** AI-generated (`FR09-CU-TC04`–`TC12`, `TC28`, `TC29`, `TC34`) + **Student-Extended (`FR09-CU-TC37`: ép kiểu ngầm `true`, `[1]`, `"1"`)** — tổng **13 TCs FAIL** cả tầng API lẫn tầng DB.
- **Steps to Reproduce:**
  1. Khởi động backend SUT và seed dữ liệu: `node submission/tests/fr09/fr09-db-manager.js seed --api coupon-usage`.
  2. Gửi `POST http://localhost:3000/api/coupon-usage` với JWT hợp lệ và lần lượt các payload `coupon_id` không hợp lệ:
     - `999999` không tồn tại (`TC04`), mã `is_active = 0` (`TC05`), mã hết hạn `2020-01-01` (`TC06`);
     - Biên số học: `0` (`TC07`), `-1` (`TC08`), `1.5` (`TC09`), `2147483647` (`TC10`);
     - Thiếu trường `{}` (`TC11`), `null` (`TC12`);
     - Injection/Type Safety: `"1 OR 1=1"` (`TC28`), `"<script>alert(1)</script>"` (`TC29`), `{"id": 1}` (`TC34`);
     - Ép kiểu ngầm (`TC37`): `true` (`TC37a`), `[1]` (`TC37b`), `"1"` (`TC37c`).
  3. Kiểm tra response HTTP và số dòng được chèn trong bảng `coupon_usage` bằng `fr09-db-manager.js verify`.
- **Expected Result:**
  - Mọi request trên phải bị từ chối với **`400 Bad Request`** (hoặc `404 Not Found` cho mã không tồn tại), body `{ "error": "..." }` khớp schema `apiError`.
  - Bảng `coupon_usage` **không có thêm bản ghi nào** (`expected = 0` cho toàn bộ 13 TCs).
- **Actual Result:**
  - Tất cả **13/13 TCs** (gồm cả 3 biến thể của `TC37`, tổng 15 requests) đều trả **`200 OK`**: `{"message":"Usage recorded"}`.
  - Kiểm tra DB (`fr09-db-manager.js verify`) xác nhận SUT đã chèn thành công bản ghi rác vào bảng `coupon_usage` cho cả 13 TCs (`actual = 1` ở 12 TCs và **`actual = 3`** ở `FR09-CU-TC37`, trong đó SQLite tự ép `true -> 1`, `[1] -> "1"`, lưu cả `NULL`, `1.5`, chuỗi XSS `<script>...`, chuỗi SQLi và `[object Object]` vào cột `coupon_id`).
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 444–454:
    ```js
    app.post("/api/coupon-usage", authenticateToken, (req, res) => {
      const { coupon_id } = req.body;
      db.run("INSERT INTO coupon_usage (coupon_id, user_id) VALUES (?, ?)", [coupon_id, req.user.id], ...);
    });
    ```
    Không có bất kỳ bước validate kiểu (`typeof coupon_id === "number" && Number.isInteger(coupon_id) && coupon_id > 0`), không truy vấn kiểm tra `coupons` (`EXISTS`, `is_active = 1`, `expired_at >= now`), và SQLite không bật `PRAGMA foreign_keys = ON` cũng như không có ràng buộc `NOT NULL` / `CHECK`.
- **Suggested Fix:**
  1. Kiểm tra chặt đầu vào: `if (typeof coupon_id !== "number" || !Number.isInteger(coupon_id) || coupon_id <= 0) return res.status(400).json({ error: "coupon_id không hợp lệ" });`.
  2. Truy vấn `SELECT * FROM coupons WHERE id = ? AND is_active = 1` trước khi `INSERT`; trả `404` nếu không tồn tại/vô hiệu hóa, trả `400` nếu `new Date(coupon.expired_at) < new Date()`.
  3. Bật `PRAGMA foreign_keys = ON;` trong `database.js` và thêm ràng buộc `NOT NULL` cho `coupon_id`, `user_id`.
- **GitHub Issue & Evidence:** [Issue #15](https://github.com/quocthaiLN/software-testing-hw06/issues/15) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-10` — `POST /api/coupon-usage` không kiểm soát giới hạn lượt dùng `max_uses_per_user` (`C5`) cả tuần tự lẫn đồng thời (Race Condition TOCTOU)

- **Severity / Priority:** Critical / P0
- **Category:** Functional (State Transition `C5`) & Concurrency (TOCTOU)
- **Endpoint:** `POST /api/coupon-usage`
- **Violated Specification:**
  - `eshop-sut/README.md` (`FR-09`, Điều kiện `C5`): *"Số lần đã dùng mã này của user `< max_uses_per_user`."* Hệ thống phải đảm bảo bất biến `COUNT(coupon_usage) <= max_uses_per_user` cho mỗi cặp `(coupon_id, user_id)` cả khi gọi tuần tự lẫn khi có nhiều request đồng thời.
- **Detected By:** AI-generated (`FR09-CU-TC14`, `FR09-CU-TC17`, `FR09-CU-TC19`) + **Student-Extended (`FR09-CU-TC36` — Race Condition 5 requests song song)** — tổng **4 TCs FAIL** cả tầng API lẫn tầng DB.
- **Steps to Reproduce:**
  1. **Tuần tự (`FR09-CU-TC14`, `TC17`, `TC19`):** Seed user đã đạt đúng giới hạn `1/1` (`TC14`), `2/2` (`TC17`), `3/3` (`TC19`), sau đó gửi thêm 1 request `POST /api/coupon-usage` với JWT hợp lệ.
  2. **Đồng thời — Race Condition (`FR09-CU-TC36`):** Seed user ở trạng thái `0/1` (`max_uses_per_user = 1`), sau đó bắn song song **5 requests** `POST /api/coupon-usage` cùng lúc bằng `pm.sendRequest` + request chính trong Newman.
  3. Kiểm tra HTTP status và số lượng bản ghi trong `coupon_usage` bằng `fr09-db-manager.js verify`.
- **Expected Result:**
  - `TC14`, `TC17`, `TC19`: Request vượt giới hạn bị chặn với **`400 Bad Request`** (hoặc `409 Conflict`), số bản ghi DB giữ nguyên (`1`, `2`, `3`).
  - `TC36`: Trong 5 requests bắn đồng thời ở trạng thái `0/1`, chỉ **đúng 1 request** trả `200 OK`, **4 requests còn lại** bị chặn (`400`/`409`), và bảng `coupon_usage` chỉ có đúng **`1`** bản ghi.
- **Actual Result:**
  - `TC14`: Trả `200 OK` (`{"message":"Usage recorded"}`), DB tăng từ `1` lên **`2`** (vượt `max=1`).
  - `TC17`: Trả `200 OK`, DB tăng từ `2` lên **`3`** (vượt `max=2`).
  - `TC19`: Trả `200 OK`, DB tăng từ `3` lên **`4`** (vượt `max=3`).
  - `TC36`: **Cả 5/5 requests song song đều trả `200 OK`** (`[200, 200, 200, 200, 200]`), DB ghi tới **`5`** bản ghi cho mã `max_uses_per_user = 1`.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 444–454: `POST /api/coupon-usage` chạy thẳng `INSERT INTO coupon_usage` mà không hề đếm `SELECT COUNT(*) FROM coupon_usage WHERE coupon_id = ? AND user_id = ?` so với `coupon.max_uses_per_user`, và cũng không dùng transaction khóa ghi (`BEGIN IMMEDIATE`) hay truy vấn chèn có điều kiện nguyên tử.
- **Suggested Fix:** Thực hiện kiểm tra và chèn trong transaction `BEGIN IMMEDIATE` (hoặc dùng câu lệnh nguyên tử `INSERT INTO coupon_usage (coupon_id, user_id) SELECT ?, ? WHERE (SELECT COUNT(*) FROM coupon_usage WHERE coupon_id = ? AND user_id = ?) < (SELECT max_uses_per_user FROM coupons WHERE id = ? AND is_active = 1)` và kiểm tra `this.changes === 0` để trả `400`/`409`).
- **GitHub Issue & Evidence:** [Issue #16](https://github.com/quocthaiLN/software-testing-hw06/issues/16) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)

---

### `BUG-FR09-11` — `POST /api/coupon-usage` chấp nhận Orphaned JWT (user không tồn tại / đã bị xóa) và chèn bản ghi mồ côi vào CSDL

- **Severity / Priority:** High / P1
- **Category:** Security & Data Integrity (`SEC-02`) — **Lỗi AI bỏ sót, Student-Extended phát hiện**
- **Endpoint:** `POST /api/coupon-usage`
- **Violated Specification:**
  - `eshop-sut/README.md §9 (SEC-02)` & `FR-09 (C4)`: Token JWT tuy còn hạn và đúng chữ ký nhưng nếu tài khoản chủ sở hữu không còn tồn tại trong bảng `users`, hệ thống phải từ chối truy cập (`401`/`403`) và không được ghi nhận dữ liệu mồ côi vào `coupon_usage`.
- **Detected By:** **Student-Extended (`FR09-CU-TC38`)** — AI ban đầu bỏ sót do các TC bảo mật JWT chỉ kiểm tra tính hợp lệ mật mã (chữ ký, `exp`, `alg: none`) mà không kiểm tra sự tồn tại thực thể user trong CSDL.
- **Steps to Reproduce:**
  1. Seed mã hợp lệ `FR09_CU_TC38` (không có bản ghi user có `id = 999999` trong bảng `users`).
  2. Ký một JWT hợp lệ còn hạn với payload `{ "id": 999999, "role": "user" }` bằng `SECRET_KEY` của SUT (mô phỏng user đã bị Admin xóa sau khi đăng nhập).
  3. Gửi `POST http://localhost:3000/api/coupon-usage` kèm JWT trên và `coupon_id` của `FR09_CU_TC38`.
  4. Kiểm tra DB bằng `fr09-db-manager.js verify --tc FR09-CU-TC38`.
- **Expected Result:**
  - Trả **`401 Unauthorized`** hoặc **`403 Forbidden`** với body `{ "error": "..." }`.
  - Bảng `coupon_usage` không có bản ghi nào gắn với `FR09_CU_TC38` (`expected = 0`).
- **Actual Result:**
  - Trả **`200 OK`**: `{"message":"Usage recorded"}`.
  - Kiểm tra DB xác nhận đã chèn **`1`** bản ghi mồ côi (`user_id = 999999`, không khớp user nào trong bảng `users`) vào `coupon_usage`.
- **Root Cause (`eshop-sut/backend/server.js`):**
  - Dòng 100–110 (`authenticateToken`): Chỉ xác minh chữ ký JWT bằng `jwt.verify(...)` mà không truy vấn bảng `users` kiểm tra user còn tồn tại.
  - `eshop-sut/backend/database.js`: Không bật `PRAGMA foreign_keys = ON;`, nên SQLite bỏ qua ràng buộc khóa ngoại `FOREIGN KEY (user_id) REFERENCES users(id)`.
- **Suggested Fix:** Bật `PRAGMA foreign_keys = ON;` trong `database.js` và kiểm tra sự tồn tại của `req.user.id` trong bảng `users` tại middleware `authenticateToken` (trả `401` nếu user không tồn tại).
- **GitHub Issue & Evidence:** [Issue #17](https://github.com/quocthaiLN/software-testing-hw06/issues/17) — [`github-issue-overview.png`](../evidences/github-issue-overview.png)
