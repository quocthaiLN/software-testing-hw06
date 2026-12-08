# Session Log

## Session 001
- Date: 2026-12-07 (UTC+07:00)
- Goal: Đọc hướng dẫn trong repository (`submission/AGENTS.md`, `policies.md`, tài liệu SUT `eshop-sut/api_specification.md`, `eshop-sut/README.md`, `eshop-sut/backend/server.js`) và đề bài `2026.HW06.API Testing_En.pdf` để khởi tạo đầy đủ danh sách yêu cầu tại `submission/requirements-list.json` cho 3 tính năng đã chọn (`FR-02`, `FR-09`, `FR-17`) với công cụ Postman + Newman.
- Completed:
  - Đối chiếu toàn bộ 17 mục của `2026.HW06.API Testing_En.pdf` (tr. 1–8), `policies.md` và mã nguồn SUT (`eshop-sut/api_specification.md`, `eshop-sut/README.md`, `eshop-sut/backend/server.js`, `eshop-sut/backend/database.js`).
  - Khởi tạo `submission/requirements-list.json` gồm **30 requirements** (`ID 1`–`ID 30`) kèm `selected_tool` (`Postman + Newman`), `github_repository` (`https://github.com/quocthaiLN/software-testing-hw06`), bảng `selected_apis` và `reconciliation_notes`:
    - **Pool A — API 1 (`FR-02`: Login and account lockout):** `POST /api/login` (`ID 3`–`ID 6`).
    - **Pool B — API 2 (`FR-09`: Discount coupons):** `POST /api/apply-coupon` kèm endpoint ghi lượt dùng `POST /api/coupon-usage` trong `server.js` để kiểm thử chuyển trạng thái điều kiện `C5` (`ID 7`–`ID 10`).
    - **Pool C — API 3 (`FR-17`: Coupon management CRUD):** `GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id` (`ID 11`–`ID 14`).
    - **Yêu cầu chung & đóng gói:** Bug report & GitHub Issues (`ID 15`), Anti-AI-Cheat `X-Student-Id: 23120352` & Newman `localhost`/`127.0.0.1` (`ID 16`), tính năng Postman (`ID 17`), CI/CD GitHub Actions với 2 sample commits pass/fail (`ID 18`), Excel test cases & summary (`ID 19`), thiết kế AI-driven API test generator tự vẽ + pseudocode (`ID 20`), Agent Skill & video demo khuyến khích (`ID 21`), OpenAPI tùy chọn (`ID 22`), AI Audit Report (`ID 23`), AI Critique 200–300 từ (`ID 24`), Git commit log (`ID 25`), Main Report (`ID 26`), Public GitHub Repo (`ID 27`), `README.md` & tự chấm điểm (`ID 28`), đóng gói `23120352_HW06_AI_API_<SelfAssessedGrade>.zip` (`ID 29`), và chuẩn bị Oral Defense (`ID 30`).
  - Cập nhật trạng thái khởi đầu trung thực (`IN PROGRESS` cho `ID 1, 23, 24, 25, 27`; `NOT START` cho các mục chưa thực hiện) và ghi log tương tác vào `submission/AI-Audit-Report.md`.
- Verification run: Kiểm tra cú pháp JSON hợp lệ của `submission/requirements-list.json`, tính duy nhất và liên tục của `ID 1..30`, tập giá trị `status` thuộc `["DONE", "IN PROGRESS", "NOT START"]`, và đối chiếu chính xác từng route/method với `eshop-sut/api_specification.md` cùng `eshop-sut/backend/server.js`.
- Commits: Chưa tạo commit mới sau `2878f2d` (`Init commit`); chờ sinh viên rà soát `submission/requirements-list.json` trước khi commit bước khởi tạo checklist.
- Files or artifacts updated: `submission/requirements-list.json`, `submission/PROGRESS.md`, `submission/AI-Audit-Report.md`.
- Known risk or unresolved issue:
  - Cần xác nhận không trùng bộ 3 API (`FR-02`, `FR-09`, `FR-17`) với các thành viên khác trong nhóm và ghi vào `Main-Report.md` để hoàn tất `ID 1`.
  - Qua đối chiếu tĩnh `server.js` với `README.md` và `api_specification.md`, đã nhận diện trước một số điểm lệch đặc tả tiềm năng cần được kiểm chứng thực tế bằng test cases ở các phiên sau (ví dụ: bộ đếm khóa tài khoản và thời gian khóa ở `POST /api/login`; điều kiện biên `min_order_amount`, công thức `percent` và thiếu kiểm tra JWT ở `POST /api/apply-coupon`; thiếu kiểm tra `role = 'admin'` ở các API quản lý coupon; không có endpoint `PUT` sửa coupon trong cả đặc tả lẫn `server.js`).
- Next best step: Tạo khung `submission/Main-Report.md` (hoàn tất bảng ánh xạ `ID 1` & phương pháp AI-First `ID 2`), commit bước khởi tạo checklist, sau đó bắt đầu **Pipeline API 1 (`FR-02`: `POST /api/login`) — Bước 1: Generate test cases từng bước với AI (`ID 3`)**.

## Session 002
- Date: 2026-12-07 (UTC+07:00)
- Goal: Thiết kế đúng **35 test cases** cho **API 1 (`FR-02`: Login and account lockout — `POST /api/login`, `ID 3`)** áp dụng Domain Partitioning, BVA, State Transitions, Security Testing (`SEC-01`–`SEC-07`) và Schema Validation; đồng thời xây dựng script quản lý test data độc lập trực tiếp tại SQLite database (`seed` / `cleanup` / `verify` / `status`).
- Completed:
  - Tạo `submission/tests/fr02/fr02-testdata.json` chuẩn hóa đúng **35 test cases** (`FR02-TC01`–`FR02-TC35`): 12 Domain Partitioning & BVA, 9 State Transitions, 9 Security Testing, 5 Schema Validation.
  - Tạo `submission/tests/fr02/fr02-db-manager.js` tương tác trực tiếp với `eshop-sut/backend/database.sqlite` (sử dụng `sqlite3` có sẵn của backend) để dựng dữ liệu độc lập cho từng TC (27 user riêng biệt, hỗ trợ `--tc`), không dùng chuỗi HTTP request dựng điều kiện, bảo vệ 2 tài khoản gốc (`admin@eshop.com`, `test@eshop.com`) và dọn dẹp triệt để sau khi chạy.
  - Tạo đặc tả chi tiết `submission/tests/fr02/fr02-testcases-spec.md` gồm sơ đồ State Machine, bảng 35 TCs, ma trận test data và JSON Schemas (`loginSuccess200`, `loginError`).
  - Cập nhật `submission/Main-Report.md` (§3.1), `submission/requirements-list.json` (`ID 3` → `DONE`) và ghi log tương tác vào `submission/AI-Audit-Report.md`.
  - Hoàn thiện **Bước 2 (`ID 4` — Human Audit)**: rà soát 100% (35/35) test cases AI sinh (`31 VALID`, `4 INCOMPLETE`, `0 INVALID`) tại `fr02-testcases-spec.md` (§6) và `Main-Report.md` (§3.2); sửa hoàn chỉnh 4 case `INCOMPLETE` (`FR02-TC23` bổ sung audit read-only `test@eshop.com`, `FR02-TC26` bổ sung `dbPostCheck`, `FR02-TC28` bổ sung `followUpAuthCheck`, `FR02-TC29` đối chiếu `FR02-TC03` + `forbiddenErrorKeywords`), đánh dấu `ID 4` → `DONE`.
  - Hoàn thiện **Bước 3 (`ID 5` — Extend)**: bổ sung **5 test cases mở rộng do sinh viên thiết kế** (`FR02-TC36`–`FR02-TC40`) kèm phân tích nguyên nhân AI bỏ sót vào `fr02-testcases-spec.md` (§4.5), `fr02-testdata.json` (tổng **40 TCs**, đã loại bỏ metadata `source`/`whyAiMissed` khỏi runtime JSON), `fr02-db-manager.js`, `Main-Report.md` (§3.3) và `requirements-list.json` (`ID 5` → `DONE`).
- Verification run:
  - Kiểm tra `fr02-testdata.json`: `Total TCs: 40`, `Unique IDs: 40`, `0` trường `source`/`whyAiMissed`, `31` TCs có seed (`32` bản ghi `users`), `ID 3 = DONE`, `ID 4 = DONE`, `ID 5 = DONE`.
  - Chạy thực tế vòng đời `seed` → `verify --tc FR02-TC23` (phát hiện `SEC-01_sut_user_test@eshop.com: PLAINTEXT`) → `cleanup` → `status` (`0/32`, protected `2/2`) trên `eshop-sut/backend/database.sqlite` thành công.
- Commits: Tạo commit cho hoàn tất **FR-02 Steps 1–3 (`ID 3`, `ID 4`, `ID 5`)** trong `submission/`.
- Files or artifacts updated: `submission/tests/fr02/fr02-testdata.json`, `submission/tests/fr02/fr02-db-manager.js`, `submission/tests/fr02/fr02-testcases-spec.md`, `submission/Main-Report.md`, `submission/requirements-list.json`, `submission/PROGRESS.md`, `submission/AI-Audit-Report.md`.
- Known risk or unresolved issue:
  - `eshop-sut/backend/database.js` chạy `initDatabase()` mỗi lần khởi động lại `server.js`, do đó luôn phải chạy `fr02-db-manager.js seed` **sau** khi backend đã khởi động.
- Next best step: Thực hiện **Bước 4 (`ID 6` — Execute bằng Postman + Newman)** cho toàn bộ **40 test cases** của `FR-02` với header `X-Student-Id: 23120352`, thu thập Newman CLI/HTML report, bằng chứng Anti-AI-Cheat (`ID 16`) và log các lỗi thực tế (`ID 15`).

## Session 003
- Date: 2026-12-07 (UTC+07:00)
- Goal: Xây dựng Postman Collection & Environment cho `FR-02: Login and account lockout`, viết script tự động chạy Newman xuất kết quả JSON và tổng hợp trạng thái PASS/FAIL cho từng testcase (`FR02-TC01`–`FR02-TC40`), đồng thời cập nhật các bước chạy và bảng kết quả vào `submission/Main-Report.md` (`ID 6`).
- Completed:
  - Tạo Postman Collection `submission/tests/fr02/postman/FR02-Login-and-Account-Lockout.postman_collection.json` (`FR-02: Login and account lockout`, 5 thư mục, 45 request items bao phủ đủ 40 TCs, 100% có Pre-request Script gắn `X-Student-Id: 23120352` + ký HMAC-SHA256 và Post-response Script dùng `pm.test()` / `pm.expect()` + `Ajv`) và Environment `submission/tests/fr02/postman/EShop-Local.postman_environment.json` (`EShop Local - FR-02`).
  - Tạo script `submission/tests/fr02/run-fr02-newman.js` tự động chạy khép kín: warm-up Newman → `fr02-db-manager.js seed` → chạy Newman với `--reporters cli,json` xuất `submission/tests/fr02/results/fr02-newman-raw.json` → chạy ngay `fr02-db-manager.js verify` → `fr02-db-manager.js cleanup` → tổng hợp kết quả theo từng testcase ra `submission/tests/fr02/results/fr02-testcases-results.json`.
  - Cập nhật `submission/Main-Report.md` (§3.4: tài nguyên thực thi, các bước chạy, bảng tổng quan và bảng kết quả chi tiết 40/40 TCs trích xuất từ JSON; §7.1: bảng tổng hợp 6 bugs thực tế của `FR-02`) và đánh dấu `ID 6` → `DONE`, `ID 15` & `ID 26` → `IN PROGRESS` trong `submission/requirements-list.json`.
  - Viết hồ sơ chi tiết **6 Bug Reports cho FR-02 (`ID 15`)** tại `submission/issues/fr02-bugs.md` (`BUG-FR02-01`–`BUG-FR02-06`: 4 bugs phát hiện bởi AI+Audit, **2 bugs phát hiện bởi Student-Extended** mà AI bỏ sót) kèm bước tái hiện, Expected vs Actual, root cause trong `eshop-sut/backend/server.js` và đề xuất sửa lỗi.
  - Ghi nhận nguyên văn toàn bộ 4 prompts & AI outputs của Session 003 vào `submission/AI-Audit-Report.md` (`ID 23`).
- Verification run:
  - Thực thi `node submission/tests/fr02/run-fr02-newman.js` trên SUT cục bộ `http://localhost:3000`:
    - `X-Student-Id: 23120352` xác nhận trên **49/49** HTTP requests (45 request items + 4 concurrent sub-requests ở `FR02-TC38`).
    - **90/90** pre-request scripts và **45/45** test scripts chạy thành công (`0` script errors).
    - **84/93** assertions PASS (`9` FAIL — khớp 100% với bản chạy Postman Runner GUI `FR-02- Login and account lockout.postman_test_run.json`).
    - Tổng hợp 40 TCs: **34/40 PASS (6 FAIL)** tầng API (`TC22, TC23, TC28, TC31, TC36, TC39`), **16/23 PASS (7 FAIL)** tầng DB (`TC09, TC13, TC14, TC15, TC21, TC23, TC26`), **28/40 PASS (12 FAIL)** tổng hợp (`sum(TC.assertions.total) = 93 === 93`).
  - Kiểm tra JSON hợp lệ cho `submission/requirements-list.json` và lịch sử Git sạch theo từng bước.
- Commits:
  - `3aecb20` — `HW06 Session 003: execute FR-02 via Postman & Newman JSON aggregator (ID 6)`
  - Commit tổng kết Session 003 — `HW06 Session 003: add FR-02 bug reports (6 bugs), update AI-Audit-Report & tracking (ID 15, 23)`
- Files or artifacts updated: `submission/tests/fr02/postman/FR02-Login-and-Account-Lockout.postman_collection.json`, `submission/tests/fr02/postman/EShop-Local.postman_environment.json`, `submission/tests/fr02/run-fr02-newman.js`, `submission/tests/fr02/results/fr02-newman-raw.json`, `submission/tests/fr02/results/fr02-testcases-results.json`, `submission/issues/fr02-bugs.md`, `submission/Main-Report.md`, `submission/AI-Audit-Report.md`, `submission/requirements-list.json`, `submission/PROGRESS.md`.
- Known risk or unresolved issue:
  - 6 bugs của `FR-02` cần được tạo trên GitHub Issues (`https://github.com/quocthaiLN/software-testing-hw06/issues`) kèm ảnh chụp màn hình và cập nhật link vào `submission/issues/fr02-bugs.md` & `submission/Main-Report.md` §7.1.
- Next best step: Chuyển sang **API 2 (`FR-09`: Discount coupons — `POST /api/apply-coupon` + `POST /api/coupon-usage`, `ID 7`–`ID 10`)**, bắt đầu từ Bước 1: Generate $\ge 35$ test cases từng bước với AI (`ID 7`).

## Session 004
- Date: 2026-12-08 (UTC+07:00)
- Goal: Hoàn thành trọn bộ **API 2 (`FR-09`: Mã Giảm Giá — `POST /api/apply-coupon` và `POST /api/coupon-usage`)** gồm Bước 1 (`ID 7` — 70 AI TCs), Bước 2 (`ID 8` — Human Audit 70/70 VALID), Bước 3 (`ID 9` — Extend 10 TCs sinh viên tự thiết kế = 80 TCs), và Bước 4 (`ID 10` — Postman Collection, Environment & thực thi Newman với `X-Student-Id: 23120352`).
- Completed:
  - **Bước 1 (`ID 7` — commit `a7364e9`):** Tạo `submission/tests/fr09/fr09-testdata.json` (70 TCs gốc), `submission/tests/fr09/fr09-db-manager.js` và `submission/tests/fr09/fr09-testcases-spec.md`.
  - **Bước 2 & 3 (`ID 8`, `ID 9` — commit `137ef50`):** Human Audit `70/70 VALID`; bổ sung 10 TCs sinh viên thiết kế (`FR09-AC-TC36`–`TC40` & `FR09-CU-TC36`–`TC40`) kèm phân tích *Why AI Missed Them* nâng tổng số lên **80 TCs độc lập**.
  - **Bước 4 (`ID 10` — Execute với Postman + Newman):**
    - Cập nhật `fr09-db-manager.js` hỗ trợ `seed --export-env` đồng bộ `userIdsJson`, `userRolesJson`, `couponIdsJson` từ SQLite vào Environment.
    - Tạo `submission/tests/fr09/generate-fr09-postman.js` sinh `submission/tests/fr09/FR09-Discount-Coupons.postman_collection.json` (`FR-09: Discount coupons`, **89 request items** phủ đủ 80 TCs, 100% có Pre-request Script ký HMAC-SHA256 + gắn `X-Student-Id: 23120352` + sinh JWT theo `auth.mode` & Post-response Tests dùng `pm.test()`/`pm.expect()`/`Ajv`) và `submission/tests/fr09/EShop-Local-FR09.postman_environment.json`.
    - Tạo & chạy thực tế `submission/tests/fr09/run-fr09-newman.js` trên `http://localhost:3000`, xuất `results/fr09-newman-raw.json` và `results/fr09-testcases-results.json`.
    - Cập nhật `submission/Main-Report.md` (§4.4), `submission/requirements-list.json` (`ID 10` → `DONE`) và `submission/AI-Audit-Report.md` (Prompt 3).
- Verification run:
  - Chạy thực tế `node submission/tests/fr09/run-fr09-newman.js` (Newman `6.2.3`) trên `http://localhost:3000`: **93/93** requests mang `X-Student-Id: 23120352`, **178** pre-request scripts, **89** test scripts, **237/326** assertions PASS (`89` FAIL).
  - Tổng hợp **80 TCs**: **45/80 PASS / 35 FAIL** (`apply-coupon`: `24/40 PASS / 16 FAIL`, `coupon-usage`: `21/40 PASS / 19 FAIL`; DB verify: `25/43 PASS / 18 FAIL`), 100% FAIL đều là lỗi thật của SUT (11 nhóm lỗi rõ ràng).
  - `fr09-db-manager.js status` sau cleanup xác nhận CSDL sạch `0/80` users, `0/65` coupons, `0` usages và dữ liệu gốc SUT nguyên vẹn (`users=2/2, coupons=4/4`).
- Commits:
  - `a7364e9` — `HW06 Session 004: design 70 FR-09 test cases (35 apply-coupon + 35 coupon-usage) & SQLite test data manager (ID 7)`
  - `137ef50` — `HW06 Session 004: complete FR-09 Human Audit (70/70 VALID) & add 10 Extended TCs (5 apply-coupon + 5 coupon-usage) (ID 8, 9)`
  - *(Chờ commit cho `ID 10`)*
- Files or artifacts updated: `submission/tests/fr09/FR09-Discount-Coupons.postman_collection.json`, `submission/tests/fr09/EShop-Local-FR09.postman_environment.json`, `submission/tests/fr09/generate-fr09-postman.js`, `submission/tests/fr09/run-fr09-newman.js`, `submission/tests/fr09/fr09-db-manager.js`, `submission/tests/fr09/results/fr09-newman-raw.json`, `submission/tests/fr09/results/fr09-testcases-results.json`, `submission/Main-Report.md`, `submission/requirements-list.json`, `submission/PROGRESS.md`, `submission/AI-Audit-Report.md`.
- Known risk or unresolved issue:
  - Chưa lập báo cáo lỗi chi tiết `submission/issues/fr09-bugs.md` (`ID 15`) cho 11 nhóm lỗi vừa phát hiện ở `FR-09`.
- Next best step: Commit bước `ID 10`, viết báo cáo lỗi chi tiết cho `FR-09` tại `submission/issues/fr09-bugs.md` (cập nhật `Main-Report.md` §7.2), sau đó chuyển sang **API 3 (`FR-17`: Coupon management CRUD — `ID 11`–`14`)**.