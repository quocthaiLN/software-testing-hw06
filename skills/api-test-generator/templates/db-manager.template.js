#!/usr/bin/env node
/**
 * {{FEATURE_ID}} Independent Database Test Data Manager (Template — Direct SQLite)
 *
 * Derived from EShop FR-17 reference implementation. Adapt SQL queries and driver
 * for PostgreSQL / MySQL / MongoDB as needed while preserving these core principles:
 *  1. Direct-DB Injection: Seed every TC's isolated preconditions directly into the DB.
 *     NEVER chain HTTP requests to build test preconditions.
 *  2. Strict Independence: Each TC uses globally unique keys/emails.
 *  3. Protected Defaults: NEVER modify or delete default SUT seed records.
 *  4. Clean Post-Test State: Remove both seeded rows and rows created during POST tests.
 *
 * Usage:
 *  node <feature>-db-manager.js seed [--tc <TC_ID>] [--api <api_key>] [--export-env <env.json>]
 *  node <feature>-db-manager.js verify [--tc <TC_ID>] [--api <api_key>] [--json]
 *  node <feature>-db-manager.js cleanup [--tc <TC_ID>] [--api <api_key>]
 *  node <feature>-db-manager.js status
 */

const path = require("path");
const fs = require("fs");

// --- Configuration (Adapt to Target SUT) -------------------------------------
const FEATURE_TAG = "{{FEATURE_ID}}"; // e.g., "FR-17"
const VALID_APIS = ["list-entities", "create-entity", "delete-entity"];
const PROTECTED_EMAILS = new Set(["admin@example.com", "user@example.com"]);
const PROTECTED_ENTITY_KEYS = new Set(["DEFAULT_ITEM_1", "DEFAULT_ITEM_2"]);

const repoRoot = path.resolve(__dirname, "../../..");
const dbPath = process.env.SUT_DB_PATH || path.join(repoRoot, "backend/database.sqlite");
const testDataPath = path.join(__dirname, "{{feature}}-testdata.json");

// Replace with your SUT's DB client (sqlite3, pg, mysql2, etc.)
const sqlite3 = require(process.env.SQLITE3_MODULE || "sqlite3").verbose();

// --- Helpers -----------------------------------------------------------------
function loadTestData() {
  return JSON.parse(fs.readFileSync(testDataPath, "utf8"));
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const command = args[0];
  let tcId = null;
  let apiFilter = null;
  let jsonOutput = false;
  let exportEnvPath = null;
  for (let i = 1; i < args.length; i++) {
    if (args[i] === "--tc" && args[i + 1]) tcId = args[++i];
    else if (args[i] === "--api" && args[i + 1]) apiFilter = args[++i];
    else if (args[i] === "--export-env" && args[i + 1]) exportEnvPath = args[++i];
    else if (args[i] === "--json") jsonOutput = true;
  }
  return { command, tcId, apiFilter, jsonOutput, exportEnvPath };
}

const openDb = () =>
  new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => (err ? reject(err) : resolve(db)));
  });

const dbRun = (db, sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ changes: this.changes, lastID: this.lastID });
    });
  });

const dbGet = (db, sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row || null)));
  });

const dbAll = (db, sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows || [])));
  });

const closeDb = (db) =>
  new Promise((resolve, reject) => db.close((err) => (err ? reject(err) : resolve())));

function selectTargetCases(testCases, tcId, apiFilter) {
  let list = testCases;
  if (apiFilter) {
    if (!VALID_APIS.includes(apiFilter)) {
      throw new Error(`Invalid --api '${apiFilter}'. Valid: ${VALID_APIS.join(", ")}`);
    }
    list = list.filter((tc) => tc.api === apiFilter);
  }
  if (tcId) {
    list = list.filter((tc) => tc.id === tcId);
    if (list.length === 0) throw new Error(`Test case '${tcId}' not found`);
  }
  return list;
}

function resolveDynamicTimestamp(record) {
  if (typeof record.expiredAtOffsetSec === "number") {
    return new Date(Date.now() + record.expiredAtOffsetSec * 1000).toISOString();
  }
  return record.expired_at !== undefined ? record.expired_at : "2099-12-31";
}

function collectCaseEntityKeys(tc) {
  const keys = new Set();
  for (const item of (tc.dbSeed && tc.dbSeed.entities) || []) {
    if (item && typeof item.key === "string" && !PROTECTED_ENTITY_KEYS.has(item.key)) {
      keys.add(item.key);
    }
  }
  for (const key of tc.cleanupKeys || []) {
    if (typeof key === "string" && !PROTECTED_ENTITY_KEYS.has(key)) {
      keys.add(key);
    }
  }
  return Array.from(keys);
}

// --- Core Operations: Cleanup, Seed, Verify, Status --------------------------
async function deleteCaseData(db, tc) {
  const seed = tc.dbSeed || { users: [], entities: [], childRecords: [] };
  let deletedChildren = 0;
  let deletedEntities = 0;
  let deletedUsers = 0;

  for (const key of collectCaseEntityKeys(tc)) {
    const rows = await dbAll(db, "SELECT id FROM entities WHERE unique_key = ?", [key]);
    for (const row of rows) {
      const rChild = await dbRun(db, "DELETE FROM child_records WHERE entity_id = ?", [row.id]);
      deletedChildren += rChild.changes;
      const rEntity = await dbRun(db, "DELETE FROM entities WHERE id = ?", [row.id]);
      deletedEntities += rEntity.changes;
    }
  }

  // Clean up leaked NULL/empty keys if a negative POST test omitted the unique key
  if (tc.api === "create-entity" && tc.request && tc.request.body && tc.request.body.key === undefined) {
    const nullRows = await dbAll(db, "SELECT id FROM entities WHERE unique_key IS NULL");
    for (const row of nullRows) {
      await dbRun(db, "DELETE FROM child_records WHERE entity_id = ?", [row.id]);
      const r = await dbRun(db, "DELETE FROM entities WHERE id = ?", [row.id]);
      deletedEntities += r.changes;
    }
  }

  for (const u of seed.users || []) {
    if (!u || !u.email || PROTECTED_EMAILS.has(u.email)) continue;
    const row = await dbGet(db, "SELECT id FROM users WHERE email = ?", [u.email]);
    if (row) {
      const rChild = await dbRun(db, "DELETE FROM child_records WHERE user_id = ?", [row.id]);
      deletedChildren += rChild.changes;
      const rUser = await dbRun(db, "DELETE FROM users WHERE id = ?", [row.id]);
      deletedUsers += rUser.changes;
    }
  }

  return { deletedUsers, deletedEntities, deletedChildren };
}

async function seedCases(db, cases, exportEnvPath) {
  let seededUsers = 0;
  let seededEntities = 0;
  let seededChildren = 0;
  const userIds = {};
  const userRoles = {};
  const entityIds = {};

  for (const tc of cases) {
    await deleteCaseData(db, tc); // Idempotent reset before seeding
    const seed = tc.dbSeed || { users: [], entities: [], childRecords: [] };

    for (const u of seed.users || []) {
      if (PROTECTED_EMAILS.has(u.email)) {
        throw new Error(`Refusing to seed protected email '${u.email}' in ${tc.id}`);
      }
      const res = await dbRun(
        db,
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [u.name, u.email, u.password || "Password123!", u.role || "user"]
      );
      userIds[u.email] = res.lastID;
      userRoles[u.email] = u.role || "user";
      seededUsers++;
    }

    for (const e of seed.entities || []) {
      if (PROTECTED_ENTITY_KEYS.has(e.key)) {
        throw new Error(`Refusing to seed protected entity '${e.key}' in ${tc.id}`);
      }
      const expiredAt = resolveDynamicTimestamp(e);
      const res = await dbRun(
        db,
        "INSERT INTO entities (unique_key, status, value, expired_at) VALUES (?, ?, ?, ?)",
        [e.key, e.status || "active", e.value ?? 10, expiredAt]
      );
      entityIds[e.key] = res.lastID;
      seededEntities++;
    }

    for (const child of seed.childRecords || []) {
      const entityId = entityIds[child.entityKey];
      const userId = userIds[child.userEmail];
      const count = child.count || 1;
      for (let i = 0; i < count; i++) {
        await dbRun(
          db,
          "INSERT INTO child_records (entity_id, user_id) VALUES (?, ?)",
          [entityId, userId]
        );
        seededChildren++;
      }
    }
  }

  if (exportEnvPath) {
    const absEnvPath = path.resolve(repoRoot, exportEnvPath);
    if (fs.existsSync(absEnvPath)) {
      const envJson = JSON.parse(fs.readFileSync(absEnvPath, "utf8"));
      const setVar = (key, value) => {
        envJson.values = envJson.values || [];
        const existing = envJson.values.find((v) => v.key === key);
        if (existing) {
          existing.value = value;
          existing.enabled = true;
        } else {
          envJson.values.push({ key, value, type: "default", enabled: true });
        }
      };
      setVar("userIdsJson", JSON.stringify(userIds));
      setVar("userRolesJson", JSON.stringify(userRoles));
      setVar("entityIdsJson", JSON.stringify(entityIds));
      fs.writeFileSync(absEnvPath, JSON.stringify(envJson, null, 2) + "\n", "utf8");
      console.log(`Exported dynamic IDs to Postman environment: ${absEnvPath}`);
    }
  }

  console.log(
    `[${FEATURE_TAG} DB] Seeded ${cases.length} TCs: users=${seededUsers}, entities=${seededEntities}, children=${seededChildren}`
  );
}

async function verifyCases(db, cases, jsonOutput) {
  const results = [];
  let passed = 0;
  let failed = 0;
  const toArr = (v) => (Array.isArray(v) ? v : v ? [v] : []);

  for (const tc of cases) {
    if (!tc.dbPostCheck) continue;
    const checks = [];
    const check = tc.dbPostCheck;

    for (const item of toArr(check.entityExists)) {
      const row = await dbGet(db, "SELECT * FROM entities WHERE unique_key = ?", [item.key]);
      const actualExists = Boolean(row);
      const expectedExists = item.expectedExists ?? item.expected;
      checks.push({
        type: "entityExists",
        key: item.key,
        expected: expectedExists,
        actual: actualExists,
        pass: actualExists === expectedExists,
      });
      if (row && item.fields) {
        for (const [k, expectedVal] of Object.entries(item.fields)) {
          checks.push({
            type: "fieldEquals",
            key: item.key,
            field: k,
            expected: expectedVal,
            actual: row[k],
            pass: row[k] === expectedVal,
          });
        }
      }
    }

    // Detects orphaned child rows even after parent row is deleted
    for (const item of toArr(check.childCountByUser)) {
      const user = await dbGet(db, "SELECT id FROM users WHERE email = ?", [item.userEmail]);
      let actualCount = 0;
      if (user) {
        const cnt = await dbGet(
          db,
          "SELECT COUNT(*) AS cnt FROM child_records WHERE user_id = ?",
          [user.id]
        );
        actualCount = cnt ? cnt.cnt : 0;
      }
      checks.push({
        type: "childCountByUser",
        userEmail: item.userEmail,
        expected: item.expectedCount,
        actual: actualCount,
        pass: actualCount === item.expectedCount,
      });
    }

    if (check.tableIntact) {
      const placeholders = Array.from(PROTECTED_ENTITY_KEYS).map(() => "?").join(", ");
      const protectedRows = await dbAll(
        db,
        `SELECT unique_key FROM entities WHERE unique_key IN (${placeholders})`,
        Array.from(PROTECTED_ENTITY_KEYS)
      );
      checks.push({
        type: "tableIntact",
        expected: PROTECTED_ENTITY_KEYS.size,
        actual: protectedRows.length,
        pass: protectedRows.length === PROTECTED_ENTITY_KEYS.size,
      });
    }

    const tcPass = checks.every((c) => c.pass);
    if (tcPass) passed++;
    else failed++;
    results.push({ id: tc.id, api: tc.api, pass: tcPass, checks });
  }

  const summary = { totalChecked: results.length, passed, failed, results };
  if (jsonOutput) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`[${FEATURE_TAG} DB] Verify: ${passed}/${results.length} PASS, ${failed} FAIL`);
  }
}

async function cleanupCases(db, cases) {
  let users = 0;
  let entities = 0;
  let children = 0;
  for (const tc of cases) {
    const r = await deleteCaseData(db, tc);
    users += r.deletedUsers;
    entities += r.deletedEntities;
    children += r.deletedChildren;
  }
  console.log(
    `[${FEATURE_TAG} DB] Cleaned ${cases.length} TCs: users=${users}, entities=${entities}, children=${children}`
  );
}

async function showStatus(db, allCases) {
  const emails = new Set();
  const keys = new Set();
  for (const tc of allCases) {
    for (const u of (tc.dbSeed && tc.dbSeed.users) || []) {
      if (!PROTECTED_EMAILS.has(u.email)) emails.add(u.email);
    }
    for (const k of collectCaseEntityKeys(tc)) keys.add(k);
  }
  let foundUsers = 0;
  for (const e of emails) {
    if (await dbGet(db, "SELECT id FROM users WHERE email = ?", [e])) foundUsers++;
  }
  let foundEntities = 0;
  for (const k of keys) {
    if (await dbGet(db, "SELECT id FROM entities WHERE unique_key = ?", [k])) foundEntities++;
  }
  console.log(`[${FEATURE_TAG} DB] Status: users=${foundUsers}/${emails.size}, entities=${foundEntities}/${keys.size}`);
}

async function main() {
  const { command, tcId, apiFilter, jsonOutput, exportEnvPath } = parseArgs(process.argv);
  if (!["seed", "cleanup", "verify", "status"].includes(command)) {
    console.error("Usage: node <feature>-db-manager.js <seed|verify|cleanup|status> [--tc <ID>] [--api <key>] [--export-env <path>] [--json]");
    process.exit(1);
  }
  const data = loadTestData();
  const targetCases = selectTargetCases(data.testCases, tcId, apiFilter);
  const db = await openDb();
  try {
    if (command === "seed") await seedCases(db, targetCases, exportEnvPath);
    else if (command === "verify") await verifyCases(db, targetCases, jsonOutput);
    else if (command === "cleanup") await cleanupCases(db, targetCases);
    else if (command === "status") await showStatus(db, data.testCases);
  } finally {
    await closeDb(db);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`[${FEATURE_TAG} DB] Error:`, err.message);
    process.exit(1);
  });
}
