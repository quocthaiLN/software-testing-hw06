# Domain Partitioning Guide (Input & Output)

Use this guide in **Step 3 (Test Case Design)** to systematically derive Equivalence Class Partitioning (ECP) test cases for both **API Inputs** and **API Outputs**.

---

## 1. Core Principle

Divide every input domain and output domain into disjoint **Equivalence Classes (Partitions)**—both **Valid Partitions** (expected to succeed) and **Invalid Partitions** (expected to fail gracefully with `4xx`). Select at least one representative value per partition so every distinct behavior path is exercised without redundant tests.

---

## 2. Input Domain Partitioning Dimensions

Inspect every parameter across **Path**, **Query**, **Headers**, **Request Body**, and **Pre-existing DB State**:

| Input Dimension | Valid Partitions | Invalid Partitions |
| :--- | :--- | :--- |
| **Required Fields** | All required fields present and valid | Entire body `{}` empty; omit each required field individually (`undefined`); pass explicit `null` |
| **Enums / Discrete Values** | Every allowed enum member (e.g., `"percent"`, `"fixed"`) | Unknown enum value (`"cashback"`), wrong case (`"PERCENT"`, `"Fixed"`), empty string `""`, numeric code instead of string |
| **Strings (Identifiers, Codes, Names)** | Standard ASCII, Unicode/diacritics (e.g., `"GIẢM_50%_TẾT"`), hyphen/underscore | Empty `""`, whitespace-only `"   "`, leading/trailing spaces (`" CODE "`), case-variant duplicate (`"code"` vs `"CODE"`), wrong type (`123`, `true`, `[]`, `{}`) |
| **Numbers (Amounts, Quantities, IDs)** | Positive integers, allowed decimals (if spec allows), `0` (if non-negative allowed) | Negative numbers, `0` (when positive required), floats for integer-only fields (`1.5`), numeric strings (`"100"`), non-numeric strings (`"abc"`), `NaN`/`Infinity` |
| **Booleans / Flags** | `true`/`false` or `1`/`0` per contract | Wrong type (`"yes"`, `2`, `null`) |
| **Dates / Timestamps** | Valid future ISO date (`"2099-12-31"`), valid ISO-8601 datetime | Malformed string (`"not-a-date"`), impossible calendar date (`"2026-02-30"`), past date when future required (`"2020-01-01"`) |
| **Query Parameters** | Supported filter/sort/pagination params | Unsupported/unexpected query params (verify graceful ignore or `400`, never `500`), invalid filter values |
| **Path Parameters (`:id`)** | Existing resource ID (numeric/UUID per spec) | Non-existent ID, wrong format (`"abc"`, `"1.5"`), parameter confusion (passing unique `code` instead of numeric `:id`), missing path segment |
| **Content-Type & Payload Format** | `application/json` with valid JSON | `text/plain`, `application/x-www-form-urlencoded`, malformed/truncated JSON (`{"code":`) |
| **Pre-existing DB Entity State** | Active entity, inactive entity (`is_active = 0`), expired entity, unused vs partially used vs exhausted | Duplicate unique key (against active, inactive, or expired record), non-existent parent/foreign key |

---

## 3. Output Domain Partitioning Dimensions

Always design test cases to trigger **every documented and undocumented output partition**:

| Output Dimension | Partitions to Verify |
| :--- | :--- |
| **HTTP Status Families** | `200 OK` / `201 Created` / `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `413 Payload Too Large`, `415 Unsupported Media Type`, `422 Unprocessable Entity`, `405 Method Not Allowed` (and assert **never** `500` on client errors) |
| **Response Payload Shapes** | Collection endpoints: empty array `[]` (if applicable), single target item, mixed-state items (active + inactive + expired). Single-resource endpoints: full entity fields, creation confirmation (`{ message, id }`), deletion confirmation |
| **Error Payload Shapes** | Consistent JSON error schema `{ "error": string }` with `Content-Type: application/json` (never Express HTML error page or raw SQLite/DB stack trace) |
| **Database Post-State Partitions** | Row inserted with exact normalized fields; row unchanged on rejected `POST`/`PUT`/`DELETE`; row deleted on valid `DELETE`; dependent child rows cascade-deleted (no orphans); protected default rows intact |

---

## 4. Worked Example (Parameter Partition Table)

Example for `POST /api/admin/coupons`:

| Parameter | Valid Partitions | Invalid Partitions | Expected Output Partition |
| :--- | :--- | :--- | :--- |
| `code` | `VP1`: unique uppercase alphanumeric; `VP2`: Unicode/special allowed chars | `IP1`: missing/`undefined`; `IP2`: `""`; `IP3`: `"   "`; `IP4`: duplicate exact; `IP5`: duplicate lowercase/trimmed | Valid → `200`/`201` + DB row created; `IP1–IP3` → `400` + no DB row; `IP4–IP5` → `409`/`400` + no duplicate |
| `type` | `VP1`: `"percent"`; `VP2`: `"fixed"` | `IP1`: missing; `IP2`: `"cashback"`; `IP3`: `"PERCENT"` / `"Fixed"` | Valid → `200`/`201`; Invalid → `400` + no DB row |
| `discount_value` | `VP1`: valid positive number within range | `IP1`: missing; `IP2`: `0`; `IP3`: negative; `IP4`: string `"not_a_number"` | Valid → `200`/`201`; Invalid → `400` + no DB row |
| `expired_at` | `VP1`: valid future date | `IP1`: missing; `IP2`: invalid string; `IP3`: past date | Valid → `200`/`201`; Invalid → `400` + no DB row |

---

## 5. Checklist Before Leaving Domain Partitioning

- [ ] Every input parameter (path, query, header, body, DB precondition) has at least 1 valid and all relevant invalid partitions covered.
- [ ] Every documented HTTP status code and error shape is targeted by at least 1 test case.
- [ ] Normalization traps (leading/trailing whitespace, case sensitivity) are explicitly partitioned.
- [ ] Output DB post-state partitions are paired with `dbPostCheck` entries in `testdata.json`.
