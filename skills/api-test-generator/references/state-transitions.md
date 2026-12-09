# State Transition Testing Guide

Use this guide in **Step 3 (Test Case Design)** to test entity lifecycles, counters, idempotency, and cross-table referential integrity—while strictly obeying **Direct-DB Isolation (no HTTP setup chaining)**.

---

## 1. Core Principle

Model every resource as a **Finite State Machine (FSM)** defined by `(Current State, Event/API Call) -> (Next State, HTTP Response, DB Side Effects)`. Test both **valid transitions** and **invalid/forbidden transitions**.

---

## 2. Direct-DB Seeding for Intermediate States

**NEVER** chain `POST -> PUT -> POST` HTTP requests just to reach an intermediate state like `Exhausted (1/1)` or `Inactive`. Instead:
1. Seed the exact starting state directly into the database via `dbSeed` in `testdata.json` (e.g., insert entity row + `N` child usage rows).
2. Execute the **single target API request** under test (exception: true idempotency tests such as **Double-DELETE** on the exact same `:id`, where both calls test the target endpoint itself).
3. Assert both the HTTP response and the resulting database state via `dbPostCheck`.

---

## 3. Common REST API State Transition Scenarios

| Pattern | Starting State (Seeded in DB) | Action (Target API) | Expected Next State & Assertions |
| :--- | :--- | :--- | :--- |
| **Create (`S_none -> S_active`)** | Entity does not exist | `POST /resources` (valid) | `200`/`201`; DB row exists with default flags (`is_active = 1`, `usage = 0`) |
| **Duplicate Create (Active / Inactive / Expired)** | Entity exists in `Active`, `Inactive`, or `Expired` state | `POST /resources` (same unique key) | `409 Conflict` (or `400`); existing row untouched; no duplicate inserted |
| **Usage Counter States (`S0 -> S1 -> S_max`)** | `S0`: `0/1` unused; `S1`: `1/1` exhausted; `S2`: `1/2` partial; `S3`: `2/2` multi-use exhausted; `S4`: multi-user independent counters | `GET` / `POST` apply / `DELETE` | Counters respected per user; read operations do not mutate counters |
| **Delete Active / Inactive / Expired / Used** | Entity exists (unused or with `N` child rows in dependent table) | `DELETE /resources/:id` | `200`/`204`; parent row deleted **AND** child rows cascade-deleted (`childCount === 0`, no orphaned records) |
| **Double-DELETE (Idempotency / `Deleted -> Delete Again`)** | Entity exists in DB | 1st `DELETE /:id`, then 2nd `DELETE /:id` on same ID | 1st → `200`/`204` (deleted); 2nd → `404 Not Found` (must NOT return `200 OK` when `changes === 0`) |
| **Isolation Check (Sibling Preservation)** | Two entities `A` and `B` seeded in DB | `DELETE /:id_A` | `A` deleted; `B` and all `PROTECTED_RECORDS` remain 100% intact (`tableIntact: true`) |
| **Expiry / Lockout Transitions** | Record with `expiredAtOffsetSec: -60` vs `+60`, or locked account with `login_attempts = 5` | Target API | Expired/locked state enforced accurately; recovery after expiry works |

---

## 4. Database Post-Checks (`dbPostCheck`) to Pair with State Tests

Always pair state-mutating test cases with direct DB verification:
- `recordExists`: confirm creation (`true`), rejection (`false`), or deletion (`false`).
- `fieldEquals`: confirm exact persisted field values (flags, counters, normalized strings).
- `childCount` / `usageCountByUser`: detect **orphaned child records** after parent deletion (a classic defect missed by API-only assertions!).
- `tableIntact`: confirm default SUT seed records and sibling records were not harmed.
