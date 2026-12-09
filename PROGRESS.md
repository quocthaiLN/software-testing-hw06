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
  - **Bug Report `FR-09` (`ID 15`) & Evidence Postman GUI:**
    - Lập hồ sơ chi tiết **11 Bug Reports thực tế** (`BUG-FR09-01`–`BUG-FR09-11`, bao phủ 100% **35/80 TCs FAIL**) tại `submission/issues/fr09-bugs.md` kèm bước tái hiện, Expected vs Actual, root cause theo từng dòng trong `eshop-sut/backend/server.js` và đề xuất sửa lỗi (gồm 4 bugs AI+Audit, 3 bugs AI+Student-Extended mở rộng và **4 bugs chỉ Student-Extended phát hiện mà AI bỏ sót**).
    - Tích hợp 3 ảnh chụp bằng chứng chạy Postman GUI cho `FR-09` (`evidences/fr09-collection-postman.png`, `evidences/fr09-env-postman.png`, `evidences/fr09-result-postman.png`) vào `submission/Main-Report.md` (§4.4) và `submission/issues/fr09-bugs.md`.
    - Cập nhật bảng tổng hợp `FR-09` vào `submission/Main-Report.md` (§7.2) và ghi log vào `submission/AI-Audit-Report.md` (Prompt 4 & 5).
- Verification run:
  - Chạy thực tế `node submission/tests/fr09/run-fr09-newman.js` (Newman `6.2.3`) trên `http://localhost:3000`: **93/93** requests mang `X-Student-Id: 23120352`, **178** pre-request scripts, **89** test scripts, **237/326** assertions PASS (`89` FAIL).
  - Tổng hợp **80 TCs**: **45/80 PASS / 35 FAIL** (`apply-coupon`: `24/40 PASS / 16 FAIL`, `coupon-usage`: `21/40 PASS / 19 FAIL`; DB verify: `25/43 PASS / 18 FAIL`), 100% FAIL đều là lỗi thật của SUT (11 bugs độc lập, đối chiếu đủ 35/35 FAIL TCs không trùng/sót).
  - `fr09-db-manager.js status` sau cleanup xác nhận CSDL sạch `0/80` users, `0/65` coupons, `0` usages và dữ liệu gốc SUT nguyên vẹn (`users=2/2, coupons=4/4`).
- Commits:
  - `a7364e9` — `HW06 Session 004: design 70 FR-09 test cases (35 apply-coupon + 35 coupon-usage) & SQLite test data manager (ID 7)`
  - `137ef50` — `HW06 Session 004: complete FR-09 Human Audit (70/70 VALID) & add 10 Extended TCs (5 apply-coupon + 5 coupon-usage) (ID 8, 9)`
  - `02ee396` — `HW06 Session 004: execute FR-09 (80 TCs) via Postman Collection, Environment & Newman JSON aggregator (ID 10)`
  - `8dfb937` — `HW06 Session 004: add FR-09 bug reports (11 bugs) & Postman GUI evidences (ID 15, 23)`
  - `0d2d66d` — `HW06 Session 004: embed FR-02 Postman GUI evidences in Main-Report & fr02-bugs (ID 6, 15, 23)`
- Files or artifacts updated: `submission/tests/fr09/FR09-Discount-Coupons.postman_collection.json`, `submission/tests/fr09/EShop-Local-FR09.postman_environment.json`, `submission/tests/fr09/generate-fr09-postman.js`, `submission/tests/fr09/run-fr09-newman.js`, `submission/tests/fr09/fr09-db-manager.js`, `submission/tests/fr09/results/fr09-newman-raw.json`, `submission/tests/fr09/results/fr09-testcases-results.json`, `submission/evidences/fr09-collection-postman.png`, `submission/evidences/fr09-env-postman.png`, `submission/evidences/fr09-result-postman.png`, `submission/issues/fr09-bugs.md`, `submission/issues/fr02-bugs.md`, `submission/Main-Report.md`, `submission/requirements-list.json`, `submission/PROGRESS.md`, `submission/AI-Audit-Report.md`.
- Known risk or unresolved issue:
  - 11 bugs của `FR-09` (cùng 6 bugs của `FR-02`) cần được tạo trên GitHub Issues (`https://github.com/quocthaiLN/software-testing-hw06/issues`) kèm ảnh chụp màn hình và gắn link vào `submission/issues/fr09-bugs.md` & `submission/Main-Report.md` §7.2.
- Next best step: Chuyển sang **API 3 (`FR-17`: Coupon management CRUD — `ID 11`–`14`)**.

## Session 005
- Date: 2026-12-08 (UTC+07:00)
- Goal: Thực hiện **Bước 1 (`ID 11`)** cho **API 3 (`FR-17`: Quản lý Mã Giảm Giá / Coupon Management CRUD)**: thiết kế đúng **35 test cases cho mỗi API** (`GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id` — tổng **105 test cases**) áp dụng Domain Partitioning, BVA, State Transitions trên số lượt dùng & vòng đời CRUD, Security Testing (`FR-12`, `SEC-01`–`SEC-07`) và Schema Validation; đồng thời triển khai script quản lý test data độc lập trực tiếp tại SQLite database.
- Completed:
  - Phân tách công việc qua **3 sub-agents độc lập** (mỗi sub-agent thiết kế 35 TCs cho 1 API) để tránh tràn context, sau đó gộp và kiểm tra chéo tính duy nhất toàn cục:
    - Tạo `submission/tests/fr17/fr17-testdata.json`: **105 test cases** (`35` `get-coupons` + `35` `create-coupon` + `35` `delete-coupon`), **115 unique users**, **67 unique seeded coupons**, **28 `cleanupCouponCodes`**, **24 usages**, `0` trùng lặp, `0` vi phạm dữ liệu gốc SUT.
    - Tạo `submission/tests/fr17/fr17-db-manager.js`: script trực tiếp SQLite hỗ trợ `seed` (kèm `--export-env`, `--api`, `--tc`), `verify` (`couponExists`, `couponFieldEquals`, `usageCountByPair`, `usageCountByCoupon`, `tableIntact`), `cleanup` (xóa sạch cả `dbSeed` lẫn mã tạo mới bởi `POST`) và `status`, khóa cứng bảo vệ dữ liệu gốc SUT.
    - Tạo `submission/tests/fr17/fr17-testcases-spec.md`: bảng tổng quan 105 TCs, hướng dẫn `fr17-db-manager.js`, sơ đồ Mermaid State Machine, bảng chi tiết 35×3 TCs và JSON Schemas (Draft-07) khớp `api_specification.md` §5.2 & §6.4.
  - Cập nhật `submission/Main-Report.md` (§5.1), `submission/requirements-list.json` (`ID 11` → `DONE`) và `submission/AI-Audit-Report.md` (`ID 23`).
- Verification run:
  - Kiểm tra JSON & cô lập dữ liệu trên `fr17-testdata.json`: `total: 105`, `uniqueIds: 105`, `perApi: { get-coupons: 35, create-coupon: 35, delete-coupon: 35 }`, `dupEmails: []`, `dupCodes: []`, `protectedViolations: []`.
  - Kiểm tra `fr17-testcases-spec.md`: `missingInSpec: []` (đủ 105/105 TC IDs).
  - Chạy thực tế vòng đời `seed` → `status` (`115/115` users, `67/95` coupons, `24` usages) → `seed --tc FR17-DEL-TC16` → `verify --api get-coupons` (`9/9 PASS`) → `cleanup` → `status` (`0/115` users, `0/95` coupons, `0` usages; protected SUT `users=2/2`, `coupons=4/4`) trên `eshop-sut/backend/database.sqlite`.
- Commits: Chưa tạo commit cho bước `ID 11` (chờ rà soát hoặc gộp commit theo yêu cầu).
- Files or artifacts updated: `submission/tests/fr17/fr17-testdata.json`, `submission/tests/fr17/fr17-db-manager.js`, `submission/tests/fr17/fr17-testcases-spec.md`, `submission/Main-Report.md`, `submission/requirements-list.json`, `submission/PROGRESS.md`, `submission/AI-Audit-Report.md`.
- Known risk or unresolved issue:
  - Khi khởi động lại backend (`server.js`), `database.js` chạy `initDatabase()` reset bảng SQLite; do đó luôn chạy `fr17-db-manager.js seed` **sau** khi backend đã khởi động.
- **Hoàn tất Bước 2 (`ID 12` — Human Audit) & Bước 3 (`ID 13` — Extend) cho `FR-17`:**
  - Ghi nhận kết quả Human Audit `105/105 VALID` (`0 INCOMPLETE`, `0 INVALID`) và bổ sung **15 test cases sinh viên tự thiết kế (5/API)** nâng tổng bộ test `FR-17` lên **120 test cases** (**40 TCs/API**: `FR17-GET-TC36..40`, `FR17-POST-TC36..40`, `FR17-DEL-TC36..40`).
  - Nâng cấp `submission/tests/fr17/fr17-db-manager.js` hỗ trợ `usageCountByUser` để phát hiện bản ghi mồ côi trong `coupon_usage` (`FR17-DEL-TC36`); chạy kiểm chứng thực tế trên SQLite (`131/131` users, `79` seeded coupons + `44` `cleanupCouponCodes`, `26` usages → sau `cleanup` sạch `0/131`, `0/123`, `0` usages; bảo toàn `2/2` users & `4/4` coupons gốc).
  - Cập nhật `submission/tests/fr17/fr17-testcases-spec.md` (§8 Audit & §9 15 Extended TCs + *Why AI Missed Them*), `submission/Main-Report.md` (§5.2, §5.3), `submission/requirements-list.json` (`ID 12`, `ID 13` → `DONE`) và `submission/AI-Audit-Report.md` (mục `#17`).
- **Hoàn tất Bước 4 (`ID 14` — Postman Collection/Environment + Thực thi thực tế Newman) cho `FR-17`:**
  - Tạo commit `55b99df` cho bộ Postman Collection (`submission/tests/fr17/postman/FR17-Coupon-Management.postman_collection.json`), Environment (`submission/tests/fr17/postman/EShop-Local.postman_environment.json`) chuẩn hóa theo `fr02` cùng 3 ảnh chụp bằng chứng Postman GUI (`submission/evidences/fr17-{collection,env,result}-postman.png`).
  - Tạo `submission/tests/fr17/run-fr17-newman.js` và nâng cấp `fr17-db-manager.js` hỗ trợ đầy đủ cả định dạng mảng & object của `dbPostCheck` (`couponExists` kèm `fields`/`idNotEqual`, `noNullCodeInserted`, `usageCountByCoupon`/`usageCountByUser`).
  - Thực thi thực tế qua Newman (`6.2.3`) trên `http://localhost:3000`: **141/141 requests** mang `X-Student-Id: 23120352` (`0` req errors), **282** pre-request scripts, **141** test scripts, **290/408 assertions PASS** (`118` FAIL); tổng hợp 120 TCs vào `submission/tests/fr17/results/fr17-testcases-results.json` đạt **75/120 PASS | 45 FAIL** (`GET`: `36/40`, `POST`: `15/40`, `DELETE`: `24/40`; DB verify: `57/79 PASS / 22 FAIL`) — 100% FAIL là lỗi thật của SUT (9 nhóm lỗi); sau cleanup DB sạch `0/131` users, `0/123` coupons, `0` usages (bảo toàn `2/2`, `4/4`).
  - Điền hoàn chỉnh `submission/Main-Report.md` §5.4, đánh dấu `ID 14` → `DONE` trong `submission/requirements-list.json` và tạo commit `6576790`.
- **Hoàn tất tổng hợp Bug Reports cho `FR-17` (`ID 15` — phần Markdown):**
  - Tạo `submission/issues/fr17-bugs.md` gồm **9 bugs thực tế độc lập** (`BUG-FR17-01`–`BUG-FR17-09`, bao phủ 100% **45/120 TCs FAIL**: 1 bug AI+Audit, 3 bugs AI+Student-Extended mở rộng và **5 bugs chỉ Student-Extended phát hiện mà AI bỏ sót**) kèm bước tái hiện, Expected vs Actual, root cause trong `eshop-sut/backend/server.js` & `database.js`, và đề xuất sửa lỗi.
  - Cập nhật `submission/Main-Report.md` §7.3 (kèm tổng kết 26 bugs trên cả 3 API), `submission/requirements-list.json` (`ID 15` evidence) và `submission/AI-Audit-Report.md` (mục `#21`).
- **Commits Session 005:** `4670bc8` (`ID 11`), `ff6c445` (`ID 12, 13`), `55b99df` (`ID 14` Postman + evidences), `6576790` (`ID 14` Newman + §5.4), và commit kết thúc Session 005 (`ID 15, 23` — `fr17-bugs.md` + `Main-Report.md` §7.3).
- **Next best step (Session 006):** Đăng toàn bộ 26 bugs (`FR-02`, `FR-09`, `FR-17`) lên GitHub Issues kèm ảnh chụp màn hình (hoàn tất `ID 15`), thu thập bằng chứng Anti-AI-Cheat (`ID 16`), tổng hợp danh mục tính năng Postman (`ID 17`), tích hợp CI/CD GitHub Actions + Newman (`ID 18`), và xuất Excel tổng hợp (`ID 19`).

## Session 006
- Date: 2026-12-08 (UTC+07:00)
- Goal: Tạo đầy đủ **26 GitHub Issues (`#1`–`#26`)** cho toàn bộ các lỗi phát hiện trên `FR-02` (6 bugs), `FR-09` (11 bugs) và `FR-17` (9 bugs) bằng `gh` CLI (`v2.46.0`) tại `https://github.com/quocthaiLN/software-testing-hw06/issues`, cập nhật link & ảnh chụp bằng chứng vào báo cáo và `AI-Audit-Report.md`, hoàn tất `ID 15` và tạo Git commit.
- Completed:
  - Xác thực `gh auth status` (`quocthaiLN`, scope `repo`) và dùng `gh issue create` tạo thành công **26/26 GitHub Issues**:
    - **FR-02:** `#1` (`BUG-FR02-01`) – `#6` (`BUG-FR02-06`).
    - **FR-09:** `#7` (`BUG-FR09-01`) – `#17` (`BUG-FR09-11`).
    - **FR-17:** `#18` (`BUG-FR17-01`) – `#26` (`BUG-FR17-09`).
  - Gắn link trực tiếp từng issue (`#1`–`#26`) vào bảng tổng hợp trong `submission/Main-Report.md` (§7.1–§7.3) và `submission/issues/{fr02,fr09,fr17}-bugs.md`.
  - Bổ sung mục **§7.4 Bằng chứng GitHub Issues** vào `submission/Main-Report.md` kèm nhúng 2 ảnh chụp `evidences/github-issue-overview.png` và `evidences/github-issue-BUG-FR17-01.png`.
  - Đánh dấu `ID 15` → `DONE` trong `submission/requirements-list.json`, ghi đầy đủ nhật ký Session 006 (`#23`–`#25`) vào `submission/AI-Audit-Report.md` và cập nhật `submission/PROGRESS.md`.
- Verification run:
  - Xác thực tạo thành công `Total created: 26` không lỗi qua `gh issue create -R quocthaiLN/software-testing-hw06` (`#1`–`#26`).
  - Kiểm tra JSON hợp lệ của `submission/requirements-list.json` và đối chiếu không còn placeholder `*(Chờ tạo Issue & gắn ảnh)*` trong `Main-Report.md` và `issues/*.md`.
- Commits: Tạo commit hoàn tất **GitHub Issues (`#1`–`#26`), cập nhật báo cáo & AI Audit (`ID 15, 23`)** trong `submission/`.
- Files or artifacts updated: `submission/Main-Report.md`, `submission/issues/fr02-bugs.md`, `submission/issues/fr09-bugs.md`, `submission/issues/fr17-bugs.md`, `submission/evidences/github-issue-overview.png`, `submission/evidences/github-issue-BUG-FR17-01.png`, `submission/requirements-list.json`, `submission/AI-Audit-Report.md`, `submission/PROGRESS.md`.
- Known risk or unresolved issue:
  - Nhánh `main` hiện đi trước `origin/main`; cần `git push` khi sẵn sàng đồng bộ lên remote và kích hoạt GitHub Actions ở bước `ID 18`.
- Next best step: Thực hiện bằng chứng Anti-AI-Cheat (`ID 16`), danh mục tính năng Postman (`ID 17`), tích hợp CI/CD GitHub Actions + Newman (`ID 18`), và xuất bảng Excel Test Cases & Test Summary (`ID 19`).


## Session 008
- Date: 2026-12-09 (UTC+07:00)
- Goal: Thực hiện yêu cầu **ID 17** ("List the Postman features you used in your report"), cập nhật `submission/Main-Report.md` §6.2, `submission/requirements-list.json`, `submission/AI-Audit-Report.md`, `submission/PROGRESS.md` và tạo Git commit kết thúc session.
- Completed:
  - Rà soát toàn bộ 3 Postman Collections (`FR-02`, `FR-09`, `FR-17`) và 3 Postman Environments (`EShop-Local*.postman_environment.json`) để tổng hợp chính xác các tính năng đã sử dụng.
  - Cập nhật `submission/Main-Report.md` §6.2 với bảng kê **11 nhóm tính năng Postman & Newman** đã dùng thực tế (Collections v2.1.0 & Nested Folders, Environments & Typed Variables `default`/`secret`, Runtime Variables, Collection-level Pre-request Scripts & `CryptoJS`, Request-level Pre-request Scripts, Post-response Test Scripts `pm.test`/`pm.expect`/`pm.response`, JSON Schema Validation `Ajv` Draft-07, Programmatic Requests `pm.sendRequest`, Authorization & Raw/Protocol Body Testing, Collection Runner GUI & Postman Console, Newman CLI & Reporters `cli`/`json`), kèm ghi chú phạm vi không sử dụng Monitors/Mock Servers/Iteration Data Files.
  - Đánh dấu `ID 17` → `DONE` trong `submission/requirements-list.json` và ghi nhận nhật ký Session 008 vào `submission/AI-Audit-Report.md`.
- Verification run:
  - Kiểm tra JSON hợp lệ của `submission/requirements-list.json` và đối chiếu các số liệu/tên file trong `submission/Main-Report.md` §6.2 khớp 100% với 3 collections (`45 + 89 + 141 = 275` items; `93 + 326 + 408 = 827` assertions).
- Commits: Tạo commit kết thúc Session 008 (`ID 17, 23`) trong `submission/`.
- Files or artifacts updated: `submission/Main-Report.md`, `submission/requirements-list.json`, `submission/AI-Audit-Report.md`, `submission/PROGRESS.md`.
- Known risk or unresolved issue:
  - Còn các mục chưa hoàn tất cho các session tiếp theo: CI/CD GitHub Actions (`ID 18`), Test Summary & Excel (`ID 19`), AI-driven API Test Generator Diagram & Pseudocode (`ID 20`), AI Critique 200–300 từ (`ID 24`), và Tự đánh giá (`ID 28`).
- Next best step: Thực hiện tích hợp CI/CD GitHub Actions + Newman (`ID 18`) và tổng hợp bảng Test Summary (`ID 19`).

## Session 009
- Date: 2026-12-09 (UTC+07:00)
- Goal: Thực hiện yêu cầu **ID 18** — Tích hợp CI/CD bằng GitHub Actions (`.github/workflows/api-test.yaml`) kết hợp Git submodule `eshop-sut` (`https://github.com/ttbhanh/eshop-sut`), chạy Newman tự động với 2 sample commits (1 run tất cả PASS, 1 run có đúng 1 test case FAIL), thu thập ảnh chụp & đường dẫn, cập nhật `Main-Report.md` §8, `requirements-list.json`, `AI-Audit-Report.md` và `PROGRESS.md`.
- Completed:
  - Thêm Git submodule `eshop-sut` (`https://github.com/ttbhanh/eshop-sut.git`, commit `85af3ba`) vào `submission/eshop-sut` và `.gitmodules`.
  - Cập nhật cơ chế phân giải đường dẫn `eshop-sut` trong `tests/{fr02,fr09,fr17}/*-db-manager.js` để hoạt động đồng nhất cả cục bộ lẫn trong GitHub Actions runner.
  - Xây dựng bộ CI Regression Suite tại `submission/tests/ci/` (`build-ci-suite.js`, `prepare-ci-env.js`, `EShop-CI-Regression.postman_collection.json`) gồm **30 test cases** thực tế từ cả 3 API (`10 FR-02 + 10 FR-09 + 10 FR-17`, 84 assertions, 100% `X-Student-Id: 23120352`).
  - Viết workflow `submission/.github/workflows/api-test.yaml` (`EShop API Tests (Newman CI/CD)`) tự động checkout submodule, cài đặt & khởi chạy `eshop-sut/backend`, seed SQLite, chạy Newman (`cli,json,htmlextra`), dọn dẹp DB và tải lên artifact `newman-api-test-reports`.
  - Tạo & đẩy **2 sample commits** thực tế lên `main`:
    - **Sample Commit 1 (`d988511` — All Passing):** Run `#1` (`48219063107`) **SUCCESS** (`31s`) — **30/30 TCs PASS**, `84/84` assertions PASS, `0` failed.
    - **Sample Commit 2 (`5f111f8` — One TC Failing):** Kích hoạt thêm `FR17-GET-TC27` (`BUG-FR17-01` / Issue `#18`) — Run `#2` (`48219159832`) **FAILURE** (`29s`, exit code `1`) — **30/31 TCs PASS, đúng 1 TC FAIL** (`FR17-GET-TC27`, 2 assertions failed).
  - Khôi phục `EShop-CI-Regression.postman_collection.json` về baseline 30-TC xanh, chụp 5 ảnh bằng chứng (`submission/evidences/cicd-*.png`), hoàn thiện `submission/Main-Report.md` §8, đánh dấu `ID 18` → `DONE` trong `submission/requirements-list.json`, và ghi nhật ký Session 009 vào `submission/AI-Audit-Report.md`.
- Verification run:
  - Chạy thực tế trên GitHub Actions: Run `#1` (`https://github.com/quocthaiLN/software-testing-hw06/actions/runs/48219063107`, `Success`) và Run `#2` (`https://github.com/quocthaiLN/software-testing-hw06/actions/runs/48219159832`, `Failure` do duy nhất `FR17-GET-TC27`).
  - Kiểm tra JSON hợp lệ của `submission/requirements-list.json` và xác nhận trực quan 5 ảnh chụp trong `submission/evidences/cicd-*.png`.
- Commits: `d988511` (Sample Commit 1 — All Passing), `5f111f8` (Sample Commit 2 — 1 TC Failing), và commit hoàn tất báo cáo & bằng chứng CI/CD Session 009 (`ID 18, 23`).
- Files or artifacts updated: `submission/.gitmodules`, `submission/eshop-sut`, `submission/.gitignore`, `submission/.github/workflows/api-test.yaml`, `submission/tests/ci/*`, `submission/tests/{fr02,fr09,fr17}/*-db-manager.js`, `submission/evidences/cicd-*.png`, `submission/Main-Report.md`, `submission/requirements-list.json`, `submission/AI-Audit-Report.md`, `submission/PROGRESS.md`.
- Known risk or unresolved issue:
  - Còn các mục chưa hoàn tất cho các session tiếp theo: Bảng Excel Test Cases & Test Summary (`ID 19`), Thiết kế AI-driven API Test Generator Diagram & Pseudocode (`ID 20`), AI Critique 200–300 từ (`ID 24`), `README.md` tự đánh giá (`ID 28`), xuất PDF và đóng gói ZIP (`ID 25, 26, 29`).
- Next best step: Thực hiện bảng Excel Test Cases & Test Summary (`ID 19`) và thiết kế AI-driven API Test Generator (`ID 20`).

## Session 010
- Date: 2026-12-09 (UTC+07:00)
- Goal: Thực hiện yêu cầu **ID 19** — Tổng hợp toàn bộ **240 test cases** của cả 3 API (`FR-02`, `FR-09`, `FR-17`) cùng bảng Test Summary vào file Excel (`.xlsx`), đưa bảng tóm tắt vào `Main-Report.md` và `README.md`; đồng thời bổ sung đầy đủ 3 báo cáo **Newman HTML (`htmlextra`)** còn bỏ sót ở Bước 4 (`ID 6`, `ID 10`, `ID 14`, `ID 16`).
- Completed:
  - Nâng cấp 3 script tự động hóa (`tests/fr02/run-fr02-newman.js`, `tests/fr09/run-fr09-newman.js`, `tests/fr17/run-fr17-newman.js`) bổ sung reporter `htmlextra` và chạy thực tế toàn bộ 3 bộ kiểm thử trên SUT cục bộ `http://localhost:3000`, xuất 3 báo cáo Newman HTML nguyên bản:
    - `submission/tests/fr02/results/fr02-newman-report.html` (`1.1 MB`, `49/49` requests có `X-Student-Id: 23120352`, `84/93` assertions PASS, `28/40` PASS / `12` FAIL).
    - `submission/tests/fr09/results/fr09-newman-report.html` (`2.3 MB`, `93/93` requests có `X-Student-Id: 23120352`, `237/326` assertions PASS, `45/80` PASS / `35` FAIL).
    - `submission/tests/fr17/results/fr17-newman-report.html` (`4.2 MB`, `141/141` requests có `X-Student-Id: 23120352`, `290/408` assertions PASS, `75/120` PASS / `45` FAIL).
  - Xây dựng script `submission/tests/generate-excel-report.js` (dùng `exceljs`) và xuất file Excel **`submission/EShop-API-Test-Cases-and-Summary.xlsx`** (`57 KB`) gồm 5 sheets có định dạng màu trạng thái, bộ lọc và công thức động (`COUNTIF`, `COUNTIFS`, `SUM`):
    1. `Test Summary` (Tổng quan theo 3 API / 6 Endpoints, phân bổ theo 5 kỹ thuật kiểm thử, tổng hợp 26 bugs).
    2. `FR-02 Test Cases` (`40` TCs — gồm 4 case `INCOMPLETE` đã sửa & 5 case Student-Extended).
    3. `FR-09 Test Cases` (`80` TCs — gồm 70 AI `VALID` & 10 case Student-Extended).
    4. `FR-17 Test Cases` (`120` TCs — gồm 105 AI `VALID` & 15 case Student-Extended).
    5. `Bug Summary` (`26` bugs thực tế kèm link trực tiếp GitHub Issues `#1`–`#26`).
  - Cập nhật `submission/Main-Report.md` (§3.4.1, §4.4, §5.4, §6.1 bảng Test Summary đầy đủ, §6.2 dòng 11 thêm `htmlextra`, §6.3 bổ sung 3 Newman HTML reports) và soạn `submission/README.md` (Test Summary Report khớp 100% Excel & `Main-Report.md` + danh mục artifacts).
  - Tích hợp **AI-driven API Test Generator (`ID 20`)**: nhúng sơ đồ tự vẽ `submission/evidences/AI-driven API Test Generator.png` vào `submission/Main-Report.md` §9.1 kèm thuyết minh 5 giai đoạn, viết mã giả chi tiết tại `submission/ai-api-test-generator-pseudocode.py` và tóm lược tại `Main-Report.md` §9.2; bổ sung liên kết vào `submission/README.md`.
  - Tích hợp **AI Critique (`ID 24`)**: xác nhận đoạn văn sinh viên viết tại `submission/AI-Critique-Report.md` đạt đúng **250 từ** (nằm trong khung 200–300 từ) và đồng bộ nguyên văn vào `submission/Main-Report.md` §10.1.
  - Đánh dấu `ID 19` → `DONE`, `ID 20` → `DONE`, `ID 24` & `ID 28` → `IN PROGRESS` trong `submission/requirements-list.json` và ghi nhật ký Session 010 (Prompt 1 & 2) vào `submission/AI-Audit-Report.md`.
- Verification run:
  - Xác nhận cả 3 file `*-newman-report.html` đều chứa `localhost:3000` (`90`, `178`, `282` lần) và `23120352` (`46`, `91`, `142` lần), số liệu PASS/FAIL khớp 100% giữa Newman raw JSON, HTML report, Excel và Markdown (`240 TCs = 148 PASS / 92 FAIL`, `611/827` assertions, `283/283` requests, `26` bugs).
  - Đọc ngược `EShop-API-Test-Cases-and-Summary.xlsx` bằng `exceljs` xác nhận đủ 5 sheets (`22`, `41`, `81`, `121`, `27` rows) và tổng phân bổ kỹ thuật đúng `79 + 49 + 52 + 30 + 30 = 240`.
  - Đếm số từ `AI-Critique-Report.md` (`wc -w` = `250` từ), kiểm tra cú pháp Python của `ai-api-test-generator-pseudocode.py` và JSON hợp lệ của `submission/requirements-list.json`.
- Commits: `0397f93` (Newman HTML reports), `053784a` (Excel Test Cases & Test Summary + Markdown), và commit bổ sung AI Test Generator (`ID 20`) & AI Critique (`ID 24`).
- Files or artifacts updated: `submission/tests/{fr02,fr09,fr17}/run-fr*-newman.js`, `submission/tests/{fr02,fr09,fr17}/results/fr*-newman-report.html`, `submission/tests/generate-excel-report.js`, `submission/EShop-API-Test-Cases-and-Summary.xlsx`, `submission/evidences/AI-driven API Test Generator.png`, `submission/ai-api-test-generator-pseudocode.py`, `submission/AI-Critique-Report.md`, `submission/Main-Report.md`, `submission/README.md`, `submission/requirements-list.json`, `submission/AI-Audit-Report.md`, `submission/PROGRESS.md`.
- Known risk or unresolved issue:
  - Các mục bắt buộc còn lại trước khi nộp bài: hoàn thiện bảng tự chấm điểm trong `README.md` & `Main-Report.md` §11 (`ID 28`), xác nhận không trùng lặp trong nhóm tại `Main-Report.md` §1.2, xuất `git-log.txt` (`ID 25`), xuất các file PDF (`Main-Report.pdf`, `AI-Audit-Report.pdf`, `AI-Critique-Report.pdf`) và đóng gói ZIP (`ID 29`).
- Next best step: Hoàn thiện bảng tự chấm điểm (`ID 28`), xuất `git-log.txt` (`ID 25`), xuất toàn bộ bản PDF (`ID 23, 24, 26`) và đóng gói file ZIP nộp Moodle (`ID 29`).

---

## Session 011 (2026-12-09) — Tổng kết tài liệu nộp bài & Chuẩn bị vị trí Agent Skill / Video thuyết minh

- Đã hoàn tất 5 tài liệu cốt lõi trước khi triển khai Agent Skill & Video Demo (`ID 21`):
  - `submission/Main-Report.md`: hoàn thiện §1.2 (xác nhận không trùng lặp trong nhóm), §9.3 (vị trí sẵn cho Agent Skill & Video Demo YouTube), §11.1 (bảng tự chấm điểm §15: `30 + 30 + 30 + 8* = 98*/100`) và §11.2 (tổng kết & danh mục deliverables §14).
  - `submission/README.md`: hoàn thiện §2 (bổ sung `skills/` và `git-log.txt`), §3 (bảng tự chấm điểm §15) và §4 (vị trí sẵn cho Agent Skill & Video Demo).
  - `submission/skills/README.md`: tạo sẵn thư mục `skills/` và khung cấu trúc `api-test-generator/SKILL.md` + slot link YouTube thuyết minh.
  - `submission/AI-Critique-Report.md`: bổ sung metadata (Public GitHub Repo, độ dài **250 từ**), giữ nguyên văn 100% đoạn phê bình của sinh viên.
  - `submission/AI-Audit-Report.md`: hoàn thiện bảng thông tin đầu trang, giữ nguyên tuyên bố bắt buộc `I use AI tools for the following tasks,` và cập nhật nhật ký `#33`.
  - `submission/git-log.txt`: xuất đầy đủ lịch sử commit qua `git log --graph --all --stat > git-log.txt`.
- Cập nhật `submission/requirements-list.json`: `ID 28` → `DONE`; đồng bộ evidence mới nhất cho `ID 1`, `ID 21`, `ID 23`, `ID 24`, `ID 25`, `ID 26`, `ID 27`.
- Next best step: Triển khai Agent Skill (`submission/skills/api-test-generator/`) & quay Video thuyết minh YouTube (`ID 21`), cập nhật điểm tự đánh giá lên `100/100`, cập nhật lại `git-log.txt`, xuất bản PDF (`Main-Report.pdf`, `AI-Audit-Report.pdf`, `AI-Critique-Report.pdf`) và đóng gói ZIP nộp Moodle (`ID 29`).

---

## Session 012 (2026-12-09) — Hoàn tất Agent Skill `api-test-generator`, Video Demo YouTube (`ID 21`), Xuất PDF Chromium & Đóng gói bài nộp (`ID 29`)

- Date: 2026-12-09
- Goal: Xây dựng hoàn chỉnh Agent Skill tái sử dụng `api-test-generator` (`ID 21`), tích hợp link Video Demo YouTube (`https://youtu.be/RktKDIWYzkc`), nâng điểm tự đánh giá lên `100/100`, xuất 3 file PDF chất lượng cao bằng HTML/CSS + Chromium headless (`ID 23, 24, 26`), tạo Git commits tách bước, trích xuất `git-log.txt` (`ID 25`) và đóng gói `23120352_HW06_AI_API_100.zip` (`ID 29`).
- Completed:
  - Tạo `submission/skills/api-test-generator/SKILL.md`, 5 guide trong `references/{domain,bva,state-transitions,security,schema}.md`, 6 template tham số hóa trong `templates/` (kèm bước xuất báo cáo `.html` Newman qua `htmlextra`), và symlink `.agents/skills/api-test-generator`.
  - Chuẩn bị kịch bản & bộ 2 prompt demo trên `POST /api/admin/coupons`, gắn đường dẫn Video Demo YouTube [`https://youtu.be/RktKDIWYzkc`](https://youtu.be/RktKDIWYzkc) vào `submission/skills/README.md`, `submission/Main-Report.md` (§9.3, §11.1–§11.2) và `submission/README.md` (§2–§4), cập nhật điểm tự đánh giá cuối cùng lên **`100/100`**.
  - Ghi nhận nguyên văn đầy đủ 4 prompts Session 012 (`#34`–`#37`) vào `submission/AI-Audit-Report.md`.
  - Xuất bản thành công 3 file PDF bằng HTML/CSS tối ưu A4 + Chromium headless (không mất chữ, bảng & code tự co giãn chuẩn xác): `AI-Critique-Report.pdf` (1 trang, 35 KB), `AI-Audit-Report.pdf` (18 trang, 1.05 MB), `Main-Report.pdf` (32 trang, 6.18 MB).
  - Cập nhật `submission/requirements-list.json`: đánh dấu `DONE` cho toàn bộ các mục bắt buộc (`ID 1`–`ID 20`, `ID 23`–`ID 29`) và khuyến khích (`ID 21`).
  - Tạo các Git commit tách bước cho Agent Skill (`ID 21`), bộ báo cáo hoàn chỉnh + 3 PDF, và xuất lại `submission/git-log.txt`.
  - Đóng gói file nộp bài `23120352_HW06_AI_API_100.zip` tại thư mục gốc `hw06/` (loại trừ `.git/` và `node_modules/`).
- Verification run:
  - Kiểm tra trực quan `AI-Critique-Report.pdf`, xác nhận `pdfinfo` cho cả 3 PDF, kiểm tra JSON hợp lệ của `requirements-list.json`, kiểm tra 16/16 liên kết trong `SKILL.md`, kiểm tra `git status` và kiểm tra dung lượng + danh sách file trong `23120352_HW06_AI_API_100.zip` (`< 20 MB`).
- Files or artifacts updated: `submission/skills/**`, `submission/Main-Report.{md,pdf}`, `submission/AI-Audit-Report.{md,pdf}`, `submission/AI-Critique-Report.pdf`, `submission/README.md`, `submission/requirements-list.json`, `submission/PROGRESS.md`, `submission/git-log.txt`, `23120352_HW06_AI_API_100.zip`.
- Known risk or unresolved issue: Không còn hạng mục bắt buộc nào tồn đọng.
- Next best step: Chạy `git -C submission push` để đồng bộ lên GitHub Public Repo và nộp `23120352_HW06_AI_API_100.zip` lên Moodle.