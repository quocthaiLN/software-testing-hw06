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
