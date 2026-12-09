# HW06-AI — API Testing Submission (EShop SUT)

- **Student:** Le Nguyen Quoc Thai (`23120352`)
- **Course / Exercise:** Software Testing — `HW06-AI` (API Testing)
- **System Under Test (SUT):** EShop (`https://github.com/ttbhanh/eshop-sut`, integrated as Git submodule at [`eshop-sut/`](eshop-sut/))
- **Selected Tool:** Postman + Newman (`v6.2.3`, reporters: `cli`, `json`, `htmlextra`)
- **Public GitHub Repository:** [`https://github.com/quocthaiLN/software-testing-hw06`](https://github.com/quocthaiLN/software-testing-hw06)
- **Anti-AI-Cheat Header:** `X-Student-Id: 23120352` (automatically injected via Collection-level Pre-request Script on **283/283** requests)

---

## 1. Test Summary Report

Toàn bộ chi tiết **240 test cases** (trạng thái Human Audit, bản sửa, các case Student-Extended + lý do AI bỏ sót, kết quả thực thi Newman + hậu kiểm SQLite DB và 26 lỗi thực tế) được tổng hợp tại bảng Excel **[`EShop-API-Test-Cases-and-Summary.xlsx`](EShop-API-Test-Cases-and-Summary.xlsx)** (sinh tự động từ kết quả thực thi qua [`tests/generate-excel-report.js`](tests/generate-excel-report.js)).

### 1.1 Tổng quan theo Tính năng & Endpoint

| Pool | Feature | Endpoint | AI Gen | Audit VALID | Audit INCOMPLETE (Fixed) | Audit INVALID | Student Ext | Total TCs | Newman Reqs (`X-Student-Id`) | Assertions (PASS / Total) | API PASS / FAIL | DB PASS / Checked | Overall PASS / FAIL | Pass Rate |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Pool A** | **FR-02** | `POST /api/login` | 35 | 31 | 4 | 0 | 5 | **40** | 49 (49/49) | 84 / 93 | 34 / 6 | 16 / 23 | **28 / 12** | 70.0% |
| **Pool B** | **FR-09** | `POST /api/apply-coupon` | 35 | 35 | 0 | 0 | 5 | **40** | 44 (44/44) | 124 / 155 | 24 / 16 | 5 / 5 | **24 / 16** | 60.0% |
| **Pool B** | **FR-09** | `POST /api/coupon-usage` | 35 | 35 | 0 | 0 | 5 | **40** | 49 (49/49) | 113 / 171 | 21 / 19 | 20 / 38 | **21 / 19** | 52.5% |
| **Pool C** | **FR-17** | `GET /api/coupons` | 35 | 35 | 0 | 0 | 5 | **40** | 44 (44/44) | 94 / 101 | 36 / 4 | 9 / 9 | **36 / 4** | 90.0% |
| **Pool C** | **FR-17** | `POST /api/admin/coupons` | 35 | 35 | 0 | 0 | 5 | **40** | 49 (49/49) | 94 / 164 | 15 / 25 | 20 / 39 | **15 / 25** | 37.5% |
| **Pool C** | **FR-17** | `DELETE /api/admin/coupons/:id` | 35 | 35 | 0 | 0 | 5 | **40** | 48 (48/48) | 102 / 143 | 25 / 15 | 28 / 31 | **24 / 16** | 60.0% |
| **TOTAL** | **3 APIs** | **6 Endpoints** | **210** | **206** | **4** | **0** | **30** | **240** | **283 (283/283)** | **611 / 827** | **155 / 85** | **98 / 145** | **148 / 92** | **61.7%** |

### 1.2 Phân bổ theo Kỹ thuật Kiểm thử

| Kỹ thuật kiểm thử | FR-02 | FR-09 | FR-17 | Total TCs | Tỷ trọng | Overall PASS | Overall FAIL |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Domain Partitioning & BVA | 12 | 27 | 40 | **79** | 32.9% | 47 | 32 |
| State Transitions | 9 | 16 | 24 | **49** | 20.4% | 37 | 12 |
| Security Testing | 9 | 17 | 26 | **52** | 21.7% | 34 | 18 |
| Schema Validation | 5 | 10 | 15 | **30** | 12.5% | 23 | 7 |
| Extended Cases (Student) | 5 | 10 | 15 | **30** | 12.5% | 7 | **23** |
| **TOTAL** | **40** | **80** | **120** | **240** | **100.0%** | **148** | **92** |

### 1.3 Tổng hợp Lỗi Thực Tế (26 Bugs — GitHub Issues `#1`–`#26`)

| Feature | Total Bugs | Critical | High | Medium | Low | AI + Audit | AI + Extended | Student-Ext Only | GitHub Issues |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **FR-02** | **6** | 1 | 3 | 2 | 0 | 4 | 0 | **2** | `#1` – `#6` |
| **FR-09** | **11** | 5 | 3 | 2 | 1 | 4 | 3 | **4** | `#7` – `#17` |
| **FR-17** | **9** | 2 | 5 | 1 | 1 | 1 | 3 | **5** | `#18` – `#26` |
| **TOTAL** | **26** | **8** | **11** | **5** | **2** | **9** | **6** | **11** | **`#1` – `#26`** |

- **Tỷ lệ phát hiện lỗi thực tế:** 100% (**92/92**) test cases FAIL đều là lỗi thật của SUT (không có lỗi kịch bản kiểm thử).
- **Giá trị của Student-Extended:** Bộ 30 test cases sinh viên tự thiết kế có tỷ lệ bắt lỗi **76.7%** (`23/30 FAIL`), phát hiện độc lập **11/26 bugs (42.3%)** mà AI ban đầu bỏ sót hoàn toàn và mở rộng thêm biến thể nghiêm trọng cho **6/26 bugs** khác.

---

## 2. Key Artifacts & Reports

| Deliverable | File Path |
| :--- | :--- |
| **Main Report** | [`Main-Report.md`](Main-Report.md) · [`Main-Report.pdf`](Main-Report.pdf) |
| **Excel Test Cases & Summary** | [`EShop-API-Test-Cases-and-Summary.xlsx`](EShop-API-Test-Cases-and-Summary.xlsx) |
| **Newman HTML Reports (`htmlextra`)** | [`fr02-newman-report.html`](tests/fr02/results/fr02-newman-report.html) · [`fr09-newman-report.html`](tests/fr09/results/fr09-newman-report.html) · [`fr17-newman-report.html`](tests/fr17/results/fr17-newman-report.html) |
| **Postman Collections** | [`FR02`](tests/fr02/postman/FR02-Login-and-Account-Lockout.postman_collection.json) · [`FR09`](tests/fr09/FR09-Discount-Coupons.postman_collection.json) · [`FR17`](tests/fr17/postman/FR17-Coupon-Management.postman_collection.json) · [`CI Regression`](tests/ci/EShop-CI-Regression.postman_collection.json) |
| **Bug Reports (`#1`–`#26`)** | [`issues/fr02-bugs.md`](issues/fr02-bugs.md) · [`issues/fr09-bugs.md`](issues/fr09-bugs.md) · [`issues/fr17-bugs.md`](issues/fr17-bugs.md) |
| **CI/CD Pipeline** | [`.github/workflows/api-test.yaml`](.github/workflows/api-test.yaml) |
| **AI-driven API Test Generator (ID 20)** | [`evidences/AI-driven API Test Generator.png`](evidences/AI-driven%20API%20Test%20Generator.png) · [`ai-api-test-generator-pseudocode.py`](ai-api-test-generator-pseudocode.py) |
| **Agent Skill & Video Demo (ID 21)** | [`skills/api-test-generator/SKILL.md`](skills/api-test-generator/SKILL.md) · [`skills/README.md`](skills/README.md) · [YouTube Demo](https://youtu.be/RktKDIWYzkc) |
| **AI Audit Report** | [`AI-Audit-Report.md`](AI-Audit-Report.md) · [`AI-Audit-Report.pdf`](AI-Audit-Report.pdf) |
| **AI Critique Report (250 words)** | [`AI-Critique-Report.md`](AI-Critique-Report.md) · [`AI-Critique-Report.pdf`](AI-Critique-Report.pdf) |
| **Git Commit Log** | [`git-log.txt`](git-log.txt) |

---

## 3. Self-Assessment (§15 — ID 28)

| No. | Criteria | Grade | Self-Assessed Grade | Evidence & Justification |
| :---: | :--- | :---: | :---: | :--- |
| **1** | **API 1 — full pipeline (`FR-02`: generate + audit + extend + execute + bugs)** | 30 | **30** | `35` AI TCs → `100%` Audit (`31 VALID`, `4 INCOMPLETE` fixed) → `+5` Student-Extended (`40` TCs) → Postman + Newman (`49/49` reqs `X-Student-Id: 23120352`, HTML report, DB verify) → **6 real bugs** (`#1`–`#6`, `2` Student-Ext only). |
| **2** | **API 2 — full pipeline (`FR-09`: generate + audit + extend + execute + bugs)** | 30 | **30** | `70` AI TCs (`apply-coupon` + `coupon-usage`) → `100%` Audit (`70/70 VALID`) → `+10` Student-Extended (`80` TCs) → Postman + Newman (`93/93` reqs `X-Student-Id: 23120352`, HTML report, DB verify) → **11 real bugs** (`#7`–`#17`, `4` Student-Ext only). |
| **3** | **API 3 — full pipeline (`FR-17`: generate + audit + extend + execute + bugs)** | 30 | **30** | `105` AI TCs (`GET` + `POST` + `DELETE`) → `100%` Audit (`105/105 VALID`) → `+15` Student-Extended (`120` TCs) → Postman + Newman (`141/141` reqs `X-Student-Id: 23120352`, HTML report, DB verify) → **9 real bugs** (`#18`–`#26`, `5` Student-Ext only) + CI/CD GitHub Actions (2 sample commits Pass/Fail). |
| **4** | **Agent Skills (AI-driven test generator)** | 10 | **10** | Completed mandatory self-drawn architecture diagram ([`evidences/AI-driven API Test Generator.png`](evidences/AI-driven%20API%20Test%20Generator.png)) and pseudocode ([`ai-api-test-generator-pseudocode.py`](ai-api-test-generator-pseudocode.py)), plus reusable Agent Skill ([`skills/api-test-generator/SKILL.md`](skills/api-test-generator/SKILL.md) with 5 reference guides & 6 templates) and live YouTube Demo ([`https://youtu.be/RktKDIWYzkc`](https://youtu.be/RktKDIWYzkc)). |
| | **Total** | **100** | **100** | **Final self-assessed score: `100/100`.** |

---

## 4. Agent Skill & Video Demo (`ID 21`)

- **Agent Skill Directory:** [`skills/api-test-generator/`](skills/README.md) — includes [`SKILL.md`](skills/api-test-generator/SKILL.md), 5 technique guides in `references/` (`domain.md`, `bva.md`, `state-transitions.md`, `security.md`, `schema.md`), and 6 parameterized templates in `templates/`.
- **YouTube Demo Video:** [`https://youtu.be/RktKDIWYzkc`](https://youtu.be/RktKDIWYzkc) *(live demo running `api-test-generator` on `POST /api/admin/coupons` with Human Review Gate, Newman HTML report export, DB cleanup verification, and Bug Report generation)*.
