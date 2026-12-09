# Security Requirements & Security Test Case Guide

Use this guide in **Step 3 (Test Case Design)** to systematically analyze Security Requirements (OWASP API Security Top 10 & SUT `SEC-*` rules) and derive concrete security test cases.

---

## 1. Security Requirements Analysis Checklist

Before writing test cases, map every security requirement from the spec and source code to the target endpoints:

1. **Error & Information Disclosure (`SEC-01`)**: Never leak stack traces, internal file paths, SQL/SQLite constraint messages (`SQLITE_CONSTRAINT`), or Express default HTML error pages.
2. **Authentication Integrity (`SEC-02`)**: Enforce strict token verification, expiration, signature validation, algorithm pinning, and `Bearer` scheme validation.
3. **Authorization & RBAC / IDOR (`SEC-03`)**: Enforce role checks (`admin` vs `user`) and resource ownership checks on every protected route—never rely solely on frontend hiding.
4. **Input Validation & Sanitization (`SEC-04`)**: Reject malformed types, XSS payloads, oversized payloads, and mass-assignment fields before touching the database.
5. **Injection Prevention (`SEC-05`)**: Parameterize all SQL queries; verify SQLi payloads in path, query, and body neither bypass logic nor corrupt data.
6. **Abuse / Rate-Limit / Brute-Force (`SEC-06`)**: Verify lockout/throttling where applicable (e.g., login attempts, coupon guessing).
7. **Security & Cache Headers (`SEC-07`)**: Sensitive/admin endpoints should include `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`.

---

## 2. Security Test Case Derivation Matrix

### 2.1 Authentication (AuthN) Attacks
| Attack Vector | `auth.mode` in `testdata.json` | Expected Result |
| :--- | :--- | :--- |
| Missing `Authorization` header | `no_auth` | `401 Unauthorized` (JSON error) |
| Empty / malformed Bearer (`"Bearer "`) | `empty_bearer` / `malformed_bearer` | `401 Unauthorized` |
| Wrong Auth Scheme (`"Basic <valid_jwt>"`) | `basic_scheme_jwt` | `401` / `403` (catches naive `authHeader.split(" ")[1]`) |
| Raw JWT without `"Bearer "` prefix | `raw_jwt_no_prefix` | `401 Unauthorized` |
| Expired JWT (`exp < now`) | `expired_jwt` | `401` / `403` |
| Invalid JWT signature (signed with wrong key) | `invalid_signature` | `401` / `403` |
| JWT `alg: "none"` forgery (unsigned payload) | `alg_none` | `401` / `403` |
| Stale / Orphaned JWT (user ID deleted from DB) | `orphan_admin_jwt` | `401` / `403` (catches stateless JWT without DB existence check) |

### 2.2 Authorization (AuthZ / RBAC / IDOR) Attacks
| Attack Vector | Setup & Request | Expected Result |
| :--- | :--- | :--- |
| **Vertical Privilege Escalation** | Seed `role: "user"`, sign valid user JWT (`valid_user`), call admin endpoint (`GET`/`POST`/`DELETE`) | `403 Forbidden`; DB state completely unchanged (`dbPostCheck`) |
| **Downgraded-Role Stale JWT** | Seed user with `role: "user"` in DB, send old valid JWT claiming `role: "admin"` (`downgraded_admin_jwt`) | `401` / `403`; DB state unchanged |
| **Horizontal Privilege Escalation (IDOR)** | Seed User A's resource, authenticate as User B, attempt `GET`/`PUT`/`DELETE` on User A's resource ID | `403` / `404`; User A's resource intact |

### 2.3 Injection, Input Abuse & Mass Assignment
| Attack Vector | Payload Example | Expected Result |
| :--- | :--- | :--- |
| **SQL Injection (Path/Query/Body)** | `:id = 1%20OR%201=1`, `code = "' OR '1'='1' --"` | `400` / `404`; `tableIntact: true` (no unintended rows deleted/returned) |
| **Stored / Reflected XSS** | `code = "TEST<script>alert(1)</script>"`, `:id = %3Cscript%3Ealert(1)%3C%2Fscript%3E` | Rejected with `400` (or properly sanitized/encoded); never executed |
| **Oversized Payload (DoS)** | 10,000-character string in `code` or `description` | `400` or `413 Payload Too Large`; no DB insert |
| **Mass Assignment** | Send extra privileged fields (`role: "admin"`, `is_active: 1`, `id: 1`) in request body | Ignored or `400`; protected fields not overwritten |

### 2.4 Protocol Robustness & Information Leakage
| Attack Vector | Request | Expected Result |
| :--- | :--- | :--- |
| **Malformed JSON Body** | `Content-Type: application/json`, raw body `{"code":` | `400 Bad Request` with `Content-Type: application/json` (NO HTML stack trace) |
| **Wrong `Content-Type`** | `Content-Type: text/plain`, raw body `code=TEST` | `400` or `415 Unsupported Media Type` in JSON (NO `500 TypeError` destructuring crash) |
| **Unsupported HTTP Method** | `PUT /api/coupons` on a `GET`-only route | `405 Method Not Allowed` or `404` in JSON (NO Express HTML `Cannot PUT ...`) |
| **Missing Path Param** | `DELETE /api/admin/coupons/` | `400` / `404` in JSON (NO Express HTML) |
| **Security & Cache Headers** | Valid `GET` on admin/sensitive endpoint | `Cache-Control: no-store` and `X-Content-Type-Options: nosniff` present |
| **DB Constraint Error** | Trigger `UNIQUE` violation on `POST` | `409 Conflict` / `400` with friendly message; response MUST NOT contain `SQLITE_CONSTRAINT` or stack traces |
