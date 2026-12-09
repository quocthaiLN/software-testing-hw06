# Boundary Value Analysis (BVA) Guide (Input & Output)

Use this guide in **Step 3 (Test Case Design)** to derive rigorous boundary test cases on both **API Inputs** and **API Outputs**.

---

## 1. Core Principle

Defects cluster disproportionately at the edges of valid and invalid ranges (`<` vs `<=`, off-by-one length checks, JavaScript falsy coercion `value || default`, integer overflow, and timezone/clock boundaries).

For every ordered numeric, length, temporal, or cardinality domain `[min, max]`, apply **3-value BVA** (or **2-value BVA** when adjacent values are redundant):
- **Lower boundary**: `min - 1` (invalid), `min` (valid), `min + 1` (valid)
- **Upper boundary**: `max - 1` (valid), `max` (valid), `max + 1` (invalid)

---

## 2. Input BVA Patterns

### 2.1 Numeric Ranges & Precision
| Field Pattern | Boundaries to Test | Common SUT Bugs Caught |
| :--- | :--- | :--- |
| **Positive integer** (`>= 1`, e.g., `:id`, `max_uses_per_user`, `quantity`) | `-1`, `0`, `1`, `2`, `1.5` (float), `999999`, `2147483647` (`INT32_MAX`), `99999999999999999999` (`> INT64_MAX`) | `val \|\| 1` turning `0` into `1` while letting `-1` pass as truthy; accepting `1.5` in integer columns; `200 OK` on `:id = 0` or `-1` |
| **Non-negative amount** (`>= 0`, e.g., `min_order_amount`, `price`) | `-1`, `-0.01`, `0`, `1`, large value (`999999999`) | Missing `>= 0` guard allowing negative amounts; coercing `0` to `null` or default |
| **Percentage** (`1..100` or `(0, 100]`) | `-1`, `0`, `0.01` / `1`, `99`, `100`, `101` | Allowing `discount_value = 0` or `101%` discount |
| **Special numeric literals** (path/query/body) | `1e2` (scientific notation), `NaN`, `Infinity`, `-Infinity` | Loose `Number(id)` or `parseFloat` parsing `1e2` or `Infinity` as valid |

### 2.2 String Lengths
| Boundary | Test Values | Common SUT Bugs Caught |
| :--- | :--- | :--- |
| **Minimum length** | `0` (`""`), `1` (`"G"`), `min - 1`, `min` | Accepting empty string; rejecting valid 1-char code |
| **Maximum length** | `max`, `max + 1`, extreme payload (`255`, `1000`, `10,000` chars) | Unbounded column storage / DoS; missing `400` or `413 Payload Too Large` |
| **Whitespace edges** | `" "` (length 1 whitespace), `"  A  "` (valid after trim vs raw length) | Checking `code.length > 0` without `.trim()` |

### 2.3 Temporal & Expiry Boundaries
| Boundary | Test Values (Seeded Dynamically via Offset) | Common SUT Bugs Caught |
| :--- | :--- | :--- |
| **Just expired** | `now - 60s` or `now - 1s` (`expiredAtOffsetSec: -60`) | String comparison vs timestamp comparison bug; accepting just-expired records |
| **Exact boundary / near expiry** | `now + 60s` (`expiredAtOffsetSec: 60`) | Off-by-one date truncation (`YYYY-MM-DD` vs ISO-8601 UTC timestamp) |
| **Historical / far future** | `"2020-01-01"`, `"2099-12-31"` | Year overflow or rejecting valid far-future dates |

---

## 3. Output BVA Patterns

Do not stop at input boundaries—explicitly assert **output boundary fidelity**:

| Output Boundary | What to Assert |
| :--- | :--- |
| **Zero-value preservation** | When `min_order_amount = 0` or `usage_count = 0`, assert response returns exact numeric `0` (NOT `null`, `undefined`, `""`, or omitted key). |
| **Exact precision & large numbers** | Assert `discount_value = 1`, `100`, `0.5`, and `max_uses_per_user = 999999` round-trip accurately without float rounding drift or string coercion (`"999999"` vs `999999`). |
| **Minimum/maximum string round-trip** | Assert 1-char code (`"G"`), 255-char code, and Unicode string return byte-for-byte identical in `GET` responses. |
| **Collection cardinality boundaries** | Verify `GET` list endpoints handle `0` items (`[]`), `1` item, and large sets without truncation or crash; verify pagination `limit=1`, `page=1`, and out-of-range page (`[]`). |
| **Timestamp preservation** | Assert dynamic ISO timestamp (`now + 60s`) seeded in DB is returned intact without unintended timezone mangling. |

---

## 4. Worked BVA Matrix Example

| Field | Domain | Below Min | Min | Max | Above Max | Special |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `discount_value` (`percent`) | `[1, 100]` | `0`, `-10` | `1` | `100` | `101` | `0.5`, `"abc"` |
| `min_order_amount` | `[0, ∞)` | `-1` | `0` | `10000000` | — | `"abc"` |
| `max_uses_per_user` | `int >= 1` | `-1`, `0` | `1` | `999999` | — | `1.5`, `null` |
| `code` length | `[1, 64]` | `""` (0), `"   "` | `"G"` (1) | 64 chars | 255 / 10,000 chars | Unicode |
| `:id` path param | `int >= 1` | `-1`, `0` | `1` (seeded) | `2147483647` | `99999999999999999999` | `1.5`, `1e2`, `NaN`, `Infinity` |

---

## 5. Checklist Before Leaving BVA

- [ ] Every numeric field tests `0`, `-1`, `min`, `max`, `max + 1`, and non-integer/float if integer-only.
- [ ] Every string field tests `0`, `1`, whitespace-only, and oversized length (`> max` / `10,000` chars).
- [ ] Every date/expiry field tests past, near-boundary (`expiredAtOffsetSec`), and future values.
- [ ] Output assertions explicitly verify zero values, large numbers, and exact round-trip types.
