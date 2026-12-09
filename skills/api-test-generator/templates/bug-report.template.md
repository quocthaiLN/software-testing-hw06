# Bug Reports — `{{FEATURE_ID}}`: {{FEATURE_NAME}}

- **Feature / Endpoints:** `{{FEATURE_ID}}: {{FEATURE_NAME}}` — `{{ENDPOINTS_LIST}}`
- **SUT:** {{SUT_NAME}} (`{{BASE_URL}}`, `{{BACKEND_SOURCE_FILES}}`)
- **Test Execution Evidence:**
  - Aggregated Per-TC JSON: [`results/{{feature}}-testcases-results.json`](../tests/{{feature}}/results/{{feature}}-testcases-results.json)
  - Raw Newman JSON: [`results/{{feature}}-newman-raw.json`](../tests/{{feature}}/results/{{feature}}-newman-raw.json)
  - Newman HTML Report: [`results/{{feature}}-newman-report.html`](../tests/{{feature}}/results/{{feature}}-newman-report.html)
  - Postman Collection & Environment: [`{{COLLECTION_FILENAME}}.postman_collection.json`](../tests/{{feature}}/postman/{{COLLECTION_FILENAME}}.postman_collection.json) & [`{{ENV_FILENAME}}.postman_environment.json`](../tests/{{feature}}/postman/{{ENV_FILENAME}}.postman_environment.json)
- **Issue Tracker:** `{{ISSUE_TRACKER_URL}}`

---

## Bug Summary Table / Bảng Tổng Hợp Lỗi

| Bug ID | Short Title / Tiêu đề | Endpoint | Severity | Category | Violated Spec | Detected By (Source) | Failing Test Cases | Issue Tracker |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **`BUG-{{FEATURE_PREFIX}}-01`** | {{Short root-cause summary}} | `{{METHOD /path}}` | **Critical** | Security (`SEC-03`) | `{{SPEC_REF}}` | AI-generated + Human-audited | `{{TC_ID_1}}`, `{{TC_ID_2}}` | [Issue #1]({{ISSUE_URL}}) |
| **`BUG-{{FEATURE_PREFIX}}-02`** | {{Short root-cause summary}} | `{{METHOD /path}}` | **High** | Data Integrity / Validation | `{{SPEC_REF}}` | **Human-Extended (AI missed)** | `{{TC_ID_3}}` | [Issue #2]({{ISSUE_URL}}) |

> **Detection Source Summary / Thống kê nguồn phát hiện:**
> - Total genuine defects: **{{TOTAL_BUGS}}** (covering 100% of **{{TOTAL_FAIL_TCS}}/{{TOTAL_TCS}}** failing test cases).
> - Detected by AI-generated baseline: **{{AI_BUGS}}** | Expanded by Human-Extended: **{{EXPANDED_BUGS}}** | Exclusively caught by Human-Extended: **{{HUMAN_ONLY_BUGS}}**.

---

## Detailed Bug Reports / Chi Tiết Từng Bug Report

### `BUG-{{FEATURE_PREFIX}}-01` — {{Descriptive Bug Title}}

- **Severity / Priority:** Critical / P0 *(Critical/P0 | High/P1 | Medium/P2 | Low/P3)*
- **Category:** {{e.g., Security — Broken Access Control / Input Validation / Data Integrity}}
- **Endpoints:** `{{METHOD /path}}`
- **Violated Specification:**
  - `{{spec_file}} §{{section}}`: *"{{Exact requirement quote or rule violated}}"*
- **Detected By:** {{AI-generated + Human-audited | Human-Extended (AI missed)}} (`{{FAILING_TC_IDS}}`).
- **Steps to Reproduce:**
  1. Start SUT backend (`{{BASE_URL}}`) and seed isolated test data: `node {{feature}}-db-manager.js seed --tc {{TC_ID}}`.
  2. Send `{{METHOD}} {{BASE_URL}}{{PATH}}` with headers `{{HEADERS}}` and payload:
     ```json
     {{REQUEST_PAYLOAD}}
     ```
  3. Inspect HTTP response and run DB verification: `node {{feature}}-db-manager.js verify --tc {{TC_ID}}`.
- **Expected Result:**
  - **API:** Status `{{EXPECTED_STATUS}}` with `Content-Type: application/json` and body matching `{{EXPECTED_SCHEMA_OR_BODY}}`.
  - **DB:** {{Expected DB post-state, e.g., record not created / child rows cascade-deleted}}.
- **Actual Result:**
  - **API:** Returned `{{ACTUAL_STATUS}}` with body `{{ACTUAL_BODY_SNIPPET}}`.
  - **DB:** {{Actual DB verification output, e.g., `expected=false, actual=true`}}.
- **Root Cause (`{{SOURCE_FILE}}:{{LINE_RANGE}}`):**
  - {{Concise technical explanation of the defective code path}}.
- **Suggested Fix:**
  ```js
  // Concrete, minimal fix snippet
  ```
- **Evidence & Issue Link:** [Issue #{{NUM}}]({{ISSUE_URL}}) — Newman HTML report & screenshots.
