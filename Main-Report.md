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
*(Chờ thực hiện — mục tiêu $\ge 35$ test cases cho `POST /api/login`.)*

### 3.2 Bước 2: Audit — Human Review (ID 4)
*(Chờ thực hiện — gán nhãn `VALID` / `INVALID` / `INCOMPLETE` kèm lập luận và bản sửa.)*

### 3.3 Bước 3: Extend — Test cases sinh viên bổ sung (ID 5)
*(Chờ thực hiện — bổ sung $\ge 5$ test cases mới, tập trung vào security & state transitions, và giải thích nguyên nhân AI bỏ sót.)*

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
