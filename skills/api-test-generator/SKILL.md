---
name: api-test-generator
description: >-
  End-to-end Human-in-the-Loop REST API test engineering workflow. Use when the
  user asks to design, audit, automate, or execute API test suites from API
  specifications, backend source code, and frontend UI—covering Domain
  Partitioning, BVA (input & output), State Transitions, Security, and JSON
  Schema testing with direct-DB data-driven isolation (no HTTP setup chaining),
  mandatory human review, Postman/Newman execution, and structured bug reporting.
---

# API Test Generator (`api-test-generator`)

## Overview

`api-test-generator` operationalizes a rigorous, reusable **Human-in-the-Loop REST API Testing Pipeline** for any REST API + Database System Under Test (SUT). Rather than relying on brittle, chained HTTP test scripts or ad-hoc prompt generation, this skill enforces four core engineering principles:

1. **Triangulated Context Collection**: Extract both **API specifications** and **Use Case specifications** from three sources—formal specs, backend source code (routes, middleware, DB schema), and frontend UI (API calls, form validations, error handling)—to uncover hidden constraints and spec-vs-code mismatches.
2. **Formal Multi-Dimensional Test Design**: Apply systematic black-box and security techniques via dedicated guides:
   - Domain Partitioning (Input & Output) → [references/domain.md](./references/domain.md)
   - Boundary Value Analysis (Input & Output) → [references/bva.md](./references/bva.md)
   - State Transitions → [references/state-transitions.md](./references/state-transitions.md)
   - Security Requirements → [references/security.md](./references/security.md)
   - JSON Schema Contracts → [references/schema.md](./references/schema.md)
3. **Direct-DB Data-Driven Isolation (Zero HTTP Setup Chaining)**: Every test case seeds its own isolated preconditions directly into the database, executes independently without relying on any other test case, verifies post-conditions in both HTTP response and DB state, and cleans up after execution.
4. **Mandatory Human-in-the-Loop Quality Gate**: The agent MUST pause after test case design and require the human reviewer to audit test cases, flag illogical cases, and derive/approve extended edge cases before generating Postman collections or running Newman.

---

## When to Use

Activate this skill when the user wants to:
- Build a comprehensive, automated REST API test suite for one or more endpoints (CRUD, auth, checkout, admin, etc.).
- Generate data-driven test cases with direct database seeding/verification/cleanup (SQLite, PostgreSQL, MySQL, etc.).
- Synthesize executable Postman Collections (v2.1.0), Postman Environments, and Newman runner scripts with JSON/HTMLextra reporting.
- Produce root-cause Bug Reports from live API + DB test execution results.

**Do NOT use this skill** for pure frontend unit tests, static linting, or APIs where direct database access for isolated seeding/cleanup is explicitly unavailable and cannot be simulated.

### Configuration Parameters

Before starting Step 1, confirm or infer the following SUT parameters (defaults reflect the EShop FR-17 reference setup):

| Parameter | Description | Example / Reference Default |
| :--- | :--- | :--- |
| `FEATURE_ID` | Short feature identifier used in filenames & TC IDs | `fr17` / `FR17` |
| `TARGET_ENDPOINTS` | List of `METHOD /path` endpoints in scope | `GET /api/coupons`, `POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id` |
| `BASE_URL` | Target local/staging SUT base URL | `http://localhost:3000` |
| `DB_ENGINE` / `DB_PATH` | Database engine & connection path/URI | SQLite (`eshop-sut/backend/database.sqlite`) |
| `PROTECTED_RECORDS` | Default SUT seed records that MUST NEVER be modified/deleted | Default admin/user emails, default seed entities |
| `AUTH_STRATEGY` | Authentication mechanism & secret/key for local test signing | JWT HS256 (`Authorization: Bearer <token>`) |
| `CUSTOM_HEADERS` | Optional traceability/signing headers injected per request | `X-Student-Id`, `X-Request-Id`, `X-Request-Signature` |
| `OUTPUT_DIR` | Root directory for generated tests, collections, results & bugs | `submission/tests/<feature>/` & `submission/issues/` |

---

## Workflow

Follow all **8 steps strictly in order**. Do NOT skip Step 5 (Human Review Gate).

### Step 1: Collect API Specification in Detail (Spec + Source Code + UI)

Gather a complete, normalized API contract by cross-referencing **all three sources**:

1. **Formal Specification** (e.g., `api_specification.md`, OpenAPI/Swagger, README):
   - Endpoint URL, HTTP method, path params, query params, request headers, request body schema.
   - Expected HTTP status codes (`2xx`, `4xx`, `5xx`), response headers (`Content-Type`, cache/security headers), and response body schemas.
2. **Backend Source Code** (routes, controllers, middleware, DB DDL/migrations):
   - Actual route paths, middleware chain (`authenticateToken`, role checks, body parsers, error handlers).
   - Database tables, column types, `NOT NULL` / `UNIQUE` / `CHECK` / `FOREIGN KEY` constraints, and default seed records (`PROTECTED_RECORDS`).
   - Discrepancies between documented spec and actual implementation (note these as high-value test targets, **never** lower expected results to match buggy code).
3. **Frontend UI** (admin/web/mobile API client code & forms):
   - Exact payloads, field names, headers, query parameters, and response fields consumed by the UI.
   - Client-side validation constraints that may be missing on the backend.

**Step 1 Output**: A concise API Contract Summary table covering every endpoint's inputs, outputs, auth requirements, DB tables, and protected defaults.

---

### Step 2: Collect Use Case Specification in Detail (Spec + Source Code + UI)

Extract behavioral and business rules from **all three sources**:

1. **Formal Specification** (FR/UC docs, README, security requirements):
   - Actors and roles (e.g., `admin`, `user`, unauthenticated guest).
   - Preconditions, main success flow, alternative flows, exception flows, and postconditions.
   - Cross-cutting security/non-functional requirements (e.g., `SEC-01`..`SEC-07`, RBAC, rate limits, idempotency).
2. **Backend Source Code**:
   - Business calculations, state transitions (e.g., usage counters, active/inactive flags, expiry timestamps), and cross-table side effects.
   - Potential edge traps (e.g., `val || default` swallowing `0`, missing `this.changes === 0` checks, missing `ON DELETE CASCADE`).
3. **Frontend UI**:
   - End-to-end user journeys, UI state assumptions (e.g., admin listing all records vs customer viewing only active records), and error message expectations.

**Step 2 Output**: A structured Use Case & Business Rules summary (Actors, Preconditions, Flows, State Machine, Security Rules, and Risky Edge Traps).

---

### Step 3: Design Test Cases

Design comprehensive, traceable test cases by consulting **every guide in `./references/`**:

1. **Domain Partitioning (Input & Output)** — Read [references/domain.md](./references/domain.md):
   - Partition every input field (valid & invalid equivalence classes, omitted/null, case/whitespace normalization, wrong types, unexpected query params) and every output class (status families, empty/populated collections, error shapes, DB post-states).
2. **Boundary Value Analysis (Input & Output)** — Read [references/bva.md](./references/bva.md):
   - Test `min - 1`, `min`, `min + 1`, `max - 1`, `max`, `max + 1` on numeric values, string lengths, timestamps/expiry offsets, and collection sizes; verify output boundary fidelity (e.g., `0` is not coerced to `null`).
3. **State Transitions** — Read [references/state-transitions.md](./references/state-transitions.md):
   - Cover entity lifecycle transitions, counter limits, expiry states, idempotency (e.g., Double-DELETE), and referential integrity (child/orphan rows).
4. **Security Test Cases** — Read [references/security.md](./references/security.md):
   - Derive test cases from all Security Requirements: AuthN failures (missing/empty/malformed/expired/bad-signature/`alg: none`/wrong-scheme `Basic` JWT), AuthZ/RBAC/IDOR (user calling admin API, stale/deleted/downgraded JWT), Injection (SQLi, XSS), Information Leakage (`500` DB errors, HTML stack traces), and Protocol/Header hardening (`Content-Type`, malformed JSON, unsupported HTTP methods, `Cache-Control`, `X-Content-Type-Options`).
5. **Schema Validation Test Cases** — Read [references/schema.md](./references/schema.md):
   - Define strict JSON Schema Draft-07 contracts for both `2xx` success responses and `4xx`/`5xx` error responses.

Every test case MUST record: `id`, `api`, `endpoint`, `method`, `path`, `category`, `technique`, `requirementRef`, `title`, `auth`, `dbSeed`, `cleanupKeys`, `request`, `expected` (status, schema, business assertions), and `dbPostCheck`.

---

### Step 4: Data-Driven Design & Direct-DB Isolation

Structure all test data and database lifecycle management using the templates:
- Data-driven test dataset: [templates/testdata.template.json](./templates/testdata.template.json)
- Direct DB manager script: [templates/db-manager.template.js](./templates/db-manager.template.js)

**Mandatory Isolation Principles (Hard Rules)**:
1. **Inject Test Data Directly into the Database**: All preconditions (users, entities, usage/child rows, intermediate states, near-expiry timestamps) MUST be inserted directly via SQL/ORM in `db-manager.js seed`.
2. **Strict Test Case Independence**: Every test case MUST own globally unique identifiers (e.g., `<feature>_<api>_tc01@test.local`, `<FEATURE>_<API>_TC01`). One test case MUST NEVER read, mutate, or depend on records created by another test case.
3. **Protect Default SUT Seed Data**: Maintain a `PROTECTED_RECORDS` allowlist/guard in `db-manager.js` so default SUT accounts/records are never overwritten or deleted.
4. **Clean Server/DB State After Test**: Implement `cleanup` (covering both `dbSeed` records AND any records created during `POST`/negative requests via `cleanupKeys`, plus leaked `NULL`/empty rows) and `status` to confirm zero leftover test data.
5. **FORBIDDEN — No HTTP Setup Chaining**: **DO NOT** create HTTP requests to the backend (such as calling `POST /api/register`, `POST /api/login`, or `POST /api/<resource>`) to construct preconditions or scenarios for another test case. Use direct DB seeding + local JWT/auth synthesis in Pre-request scripts instead.

**Validation**: Dry-run `node <db-manager.js> seed`, `node <db-manager.js> status`, and `node <db-manager.js> cleanup` to confirm clean idempotent seeding and zero leftover records.

---

### Step 5: Mandatory Human-in-the-Loop Review Gate

> **HARD STOP — DO NOT SKIP OR AUTO-APPROVE THIS STEP.**

Before generating Postman collections or running Newman, present the designed test cases and data-driven plan to the user for review:

1. Present a structured summary table of all designed test cases grouped by Endpoint and Technique (`id`, `technique`, `title`, `input/seed summary`, `expected status & DB post-check`).
2. Explicitly ask the user to:
   - **Audit** test cases (`VALID` / `INCOMPLETE` / `INVALID`) against business & security specifications.
   - **Point out illogical test cases** (wrong expected status, contradictory preconditions, missing DB post-checks, redundant cases).
   - **Derive or request extended edge test cases** (e.g., normalization bypasses, stale/orphan tokens, concurrency/TOCTOU, malformed protocol payloads, orphaned FK records).
3. Apply every requested revision and add all approved Human-Extended test cases into `<feature>-testdata.json` and `<feature>-db-manager.js`.
4. **Proceed to Step 6 ONLY AFTER the user explicitly approves the frozen test case baseline.**

---

### Step 6: Generate Postman Collection & Environment

Once the human approves the test cases, synthesize executable Postman artifacts from the frozen `<feature>-testdata.json` using the templates:
- Collection template: [templates/postman-collection.template.json](./templates/postman-collection.template.json)
- Environment template: [templates/postman-environment.template.json](./templates/postman-environment.template.json)

Key implementation rules:
- **Folder Hierarchy**: Organize requests by `Endpoint` → `Technique (01..05)` (`01 - Domain Partitioning & BVA`, `02 - State Transitions`, `03 - Security Testing`, `04 - Schema Validation`, `05 - Human-Extended Edge Cases`).
- **Collection-Level Pre-request Script**: Inject configured traceability/custom headers (e.g., `X-Student-Id`, `X-Request-Id`, `X-Request-Timestamp`, HMAC-SHA256 `X-Request-Signature` via `CryptoJS`) and log to Postman Console.
- **Request-Level Pre-request Script**:
  - Dynamically resolve `$ENTITY_ID:<code>` / `$USER_ID:<email>` placeholders from environment JSON maps exported by `db-manager.js seed --export-env`.
  - Dynamically synthesize `Authorization` headers according to `auth.mode` (`valid_admin`, `valid_user`, `no_auth`, `expired_jwt`, `invalid_signature`, `alg_none`, `malformed_bearer`, `basic_scheme_jwt`, `raw_jwt_no_prefix`, `orphan_admin_jwt`, `downgraded_admin_jwt`).
- **Post-response Test Script**: Assert HTTP status codes, `Content-Type`, security/cache headers, business logic assertions, and Draft-07 JSON Schema validation via Postman's built-in `Ajv`.

---

### Step 7: Implement & Run Automated Tests via Newman (JSON & HTML Report)

Generate the automated runner script from [templates/run-newman.template.js](./templates/run-newman.template.js) and execute it against the live SUT:

1. **Warm up Newman CLI & HTML Reporter**: Verify `newman --version` and ensure `newman-reporter-htmlextra` (or `newman-reporter-html`) is installed.
2. **Seed DB & export dynamic IDs**: Run `node <db-manager.js> seed --export-env <env.json>`.
3. **Execute Collection via Newman & Export `.html` + `.json` Reports**:
   ```bash
   newman run <collection.json> -e <env.json> \
     --reporters cli,json,htmlextra \
     --reporter-json-export results/<feature>-newman-raw.json \
     --reporter-htmlextra-export results/<feature>-newman-report.html \
     --reporter-htmlextra-title "<FEATURE_TITLE> — Newman Report" \
     --suppress-exit-code
   ```
   - The `.html` report (`results/<feature>-newman-report.html`) provides a self-contained visual execution artifact showing request/response details, assertions, host/baseUrl, and custom headers.
4. **Verify DB post-conditions immediately**: Run `node <db-manager.js> verify --json`.
5. **Cleanup isolated test data**: Run `node <db-manager.js> cleanup` (unless `--no-cleanup` is passed).
6. **Aggregate per-TC results**: Merge Newman raw JSON + DB verify JSON into `results/<feature>-testcases-results.json` (combining API assertion status + DB verification status into `overallStatus`) and print a consolidated summary table.

**Validation**:
- Verify `requestsFailed === 0` (no connection/network errors to SUT).
- Verify `node <db-manager.js> status` shows `0` leftover test records and `100%` intact protected SUT defaults.
- Confirm all three report artifacts exist and are non-empty:
  - `results/<feature>-newman-raw.json`
  - `results/<feature>-newman-report.html` (visual Newman HTML report)
  - `results/<feature>-testcases-results.json`

---

### Step 8: Generate Bug Report

Analyze every failing test case (`apiStatus === "FAIL"` or `dbStatus === "FAIL"`) in `results/<feature>-testcases-results.json` and generate a structured Bug Report using [templates/bug-report.template.md](./templates/bug-report.template.md):

1. **Cluster failures by Root Cause**: Group multiple failing test cases that stem from the same underlying defect into a single Bug ID (`BUG-<FEATURE>-01`, `BUG-<FEATURE>-02`, ...).
2. **Verify 100% Coverage of Genuine Failures**: Confirm every failing TC is accounted for (and distinguish genuine SUT bugs from any test-script issues; fix test-script bugs and re-run Step 7 if found).
3. **Complete Every Bug Section**:
   - Summary Table (Bug ID, Title, Endpoint, Severity, Category, Violated Spec, Detection Source `AI-generated` vs `Human-Extended`, Failing TC IDs, Issue Tracker Link).
   - Detailed Bug Entries: Severity/Priority, Category, Endpoints, Violated Specification, Detected By, Steps to Reproduce, Expected Result (API + DB), Actual Result (API + DB), Root Cause with exact source file & line numbers, Suggested Fix with code snippet, and Execution Evidence links.
