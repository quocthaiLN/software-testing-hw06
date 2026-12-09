#!/usr/bin/env node
/**
 * FR-17 Independent Database Test Data Manager (Direct SQLite)
 *
 * Principles:
 *  - Every test case across the 3 CRUD APIs (GET /api/coupons, POST /api/admin/coupons,
 *    DELETE /api/admin/coupons/:id) seeds its own isolated records (users, coupons,
 *    coupon_usage) directly in SQLite without chaining HTTP requests to build preconditions.
 *  - Never modifies default SUT seed accounts (admin@eshop.com, test@eshop.com)
 *    or default SUT seed coupons (SAVE10, BIGBUY, VIP100, EXPIRED).
 *  - Supports per-TC, per-API, or full-suite seed, cleanup (including coupons created
 *    during POST requests via cleanupCouponCodes), verify, and status commands.
 *
 * Usage:
 *  node submission/tests/fr17/fr17-db-manager.js seed [--tc FR17-GET-TC01] [--api get-coupons|create-coupon|delete-coupon] [--export-env <path>]
 *  node submission/tests/fr17/fr17-db-manager.js cleanup [--tc FR17-POST-TC01] [--api get-coupons|create-coupon|delete-coupon]
 *  node submission/tests/fr17/fr17-db-manager.js verify [--tc FR17-DEL-TC01] [--api get-coupons|create-coupon|delete-coupon] [--json]
 *  node submission/tests/fr17/fr17-db-manager.js status
 */

const path = require("path");
const fs = require("fs");

const candidateRoots = [
  path.resolve(__dirname, "../.."),
  path.resolve(__dirname, "../../.."),
];
const repoRoot =
  candidateRoots.find((r) => fs.existsSync(path.join(r, "eshop-sut/backend/node_modules/sqlite3"))) ||
  candidateRoots.find((r) => fs.existsSync(path.join(r, "eshop-sut/backend/package.json"))) ||
  candidateRoots[0];
const sqlite3Path = path.join(repoRoot, "eshop-sut/backend/node_modules/sqlite3");
const sqlite3 = require(sqlite3Path).verbose();

const dbPath =
  process.env.ESHOP_DB_PATH ||
  path.join(repoRoot, "eshop-sut/backend/database.sqlite");
const testDataPath = path.join(__dirname, "fr17-testdata.json");

const VALID_APIS = ["get-coupons", "create-coupon", "delete-coupon"];
const PROTECTED_EMAILS = new Set(["admin@eshop.com", "test@eshop.com"]);
const PROTECTED_COUPON_CODES = new Set(["SAVE10", "BIGBUY", "VIP100", "EXPIRED"]);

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
    if (args[i] === "--tc" && args[i + 1]) {
      tcId = args[i + 1];
      i++;
    } else if (args[i] === "--api" && args[i + 1]) {
      apiFilter = args[i + 1];
      i++;
    } else if (args[i] === "--export-env" && args[i + 1]) {
      exportEnvPath = args[i + 1];
      i++;
    } else if (args[i] === "--json") {
      jsonOutput = true;
    }
  }
  return { command, tcId, apiFilter, jsonOutput, exportEnvPath };
}

function openDb() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) return reject(err);
      resolve(db);
    });
  });
}

function dbRun(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ changes: this.changes, lastID: this.lastID });
    });
  });
}

function dbGet(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
}

function dbAll(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
}

function closeDb(db) {
  return new Promise((resolve, reject) => {
    db.close((err) => (err ? reject(err) : resolve()));
  });
}

function selectTargetCases(testCases, tcId, apiFilter) {
  let list = testCases;
  if (apiFilter) {
    if (!VALID_APIS.includes(apiFilter)) {
      throw new Error(
        `Invalid --api value '${apiFilter}'. Use one of: ${VALID_APIS.join(", ")}.`
      );
    }
    list = list.filter((tc) => tc.api === apiFilter);
  }
  if (tcId) {
    list = list.filter((tc) => tc.id === tcId);
    if (list.length === 0) {
      throw new Error(`Test case '${tcId}' not found in fr17-testdata.json`);
    }
  }
  return list;
}

function resolveExpiredAt(coupon) {
  if (typeof coupon.expiredAtOffsetSec === "number") {
    return new Date(Date.now() + coupon.expiredAtOffsetSec * 1000).toISOString();
  }
  return coupon.expired_at !== undefined ? coupon.expired_at : "2099-12-31";
}

function collectCaseCouponCodes(tc) {
  const codes = new Set();
  const seed = tc.dbSeed || {};
  for (const c of seed.coupons || []) {
    if (c && typeof c.code === "string" && !PROTECTED_COUPON_CODES.has(c.code)) {
      codes.add(c.code);
    }
  }
  for (const code of tc.cleanupCouponCodes || []) {
    if (typeof code === "string" && !PROTECTED_COUPON_CODES.has(code)) {
      codes.add(code);
    }
  }
  return Array.from(codes);
}

async function deleteCaseData(db, tc) {
  const seed = tc.dbSeed || { users: [], coupons: [], usages: [] };
  let deletedUsages = 0;
  let deletedCoupons = 0;
  let deletedUsers = 0;

  // Delete coupon usages and coupons (both seeded and created during POST)
  const couponCodes = collectCaseCouponCodes(tc);
  for (const code of couponCodes) {
    const rows = await dbAll(db, "SELECT id FROM coupons WHERE code = ?", [code]);
    for (const row of rows) {
      const rUsage = await dbRun(db, "DELETE FROM coupon_usage WHERE coupon_id = ?", [row.id]);
      deletedUsages += rUsage.changes;
      const rCoupon = await dbRun(db, "DELETE FROM coupons WHERE id = ?", [row.id]);
      deletedCoupons += rCoupon.changes;
    }
  }

  // Clean up any NULL-code coupons if a negative POST test (missing code) leaked one
  if (tc.api === "create-coupon" && tc.request && tc.request.body && tc.request.body.code === undefined) {
    const nullRows = await dbAll(db, "SELECT id FROM coupons WHERE code IS NULL");
    for (const row of nullRows) {
      const rUsage = await dbRun(db, "DELETE FROM coupon_usage WHERE coupon_id = ?", [row.id]);
      deletedUsages += rUsage.changes;
      const rCoupon = await dbRun(db, "DELETE FROM coupons WHERE id = ?", [row.id]);
      deletedCoupons += rCoupon.changes;
    }
  }

  // Delete users and their remaining usages
  for (const u of seed.users || []) {
    if (!u || !u.email || PROTECTED_EMAILS.has(u.email)) continue;
    const row = await dbGet(db, "SELECT id FROM users WHERE email = ?", [u.email]);
    if (row) {
      const rUsage = await dbRun(db, "DELETE FROM coupon_usage WHERE user_id = ?", [row.id]);
      deletedUsages += rUsage.changes;
      const rUser = await dbRun(db, "DELETE FROM users WHERE id = ?", [row.id]);
      deletedUsers += rUser.changes;
    }
  }

  return { deletedUsers, deletedCoupons, deletedUsages };
}

async function seedCases(db, cases, exportEnvPath) {
  let seededUsers = 0;
  let seededCoupons = 0;
  let seededUsages = 0;
  const userIds = {};
  const userRoles = {};
  const couponIds = {};

  for (const tc of cases) {
    await deleteCaseData(db, tc);
    const seed = tc.dbSeed || { users: [], coupons: [], usages: [] };

    for (const u of seed.users || []) {
      if (PROTECTED_EMAILS.has(u.email)) {
        throw new Error(`Refusing to seed protected SUT email '${u.email}' in ${tc.id}`);
      }
      const res = await dbRun(
        db,
        `INSERT INTO users (name, email, password, role, login_attempts, locked_until)
         VALUES (?, ?, ?, ?, 0, NULL)`,
        [u.name, u.email, u.password || "Password123!", u.role || "user"]
      );
      userIds[u.email] = res.lastID;
      userRoles[u.email] = u.role || "user";
      seededUsers++;
    }

    for (const c of seed.coupons || []) {
      if (PROTECTED_COUPON_CODES.has(c.code)) {
        throw new Error(`Refusing to seed protected SUT coupon '${c.code}' in ${tc.id}`);
      }
      const expiredAt = resolveExpiredAt(c);
      const res = await dbRun(
        db,
        `INSERT INTO coupons (code, type, discount_value, min_order_amount, expired_at, is_active, max_uses_per_user)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          c.code,
          c.type || "percent",
          c.discount_value,
          c.min_order_amount !== undefined ? c.min_order_amount : 0,
          expiredAt,
          c.is_active !== undefined ? c.is_active : 1,
          c.max_uses_per_user !== undefined ? c.max_uses_per_user : 1,
        ]
      );
      couponIds[c.code] = res.lastID;
      seededCoupons++;
    }

    for (const usage of seed.usages || []) {
      const couponId =
        couponIds[usage.couponCode] ||
        (await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [usage.couponCode]))?.id;
      const userId =
        userIds[usage.userEmail] ||
        (await dbGet(db, "SELECT id FROM users WHERE email = ?", [usage.userEmail]))?.id;
      if (!couponId || !userId) {
        throw new Error(
          `Cannot seed usage in ${tc.id}: missing coupon '${usage.couponCode}' or user '${usage.userEmail}'`
        );
      }
      const count = usage.count || 1;
      for (let i = 0; i < count; i++) {
        await dbRun(
          db,
          "INSERT INTO coupon_usage (coupon_id, user_id) VALUES (?, ?)",
          [couponId, userId]
        );
        seededUsages++;
      }
    }
  }

  if (exportEnvPath) {
    const absEnvPath = path.resolve(repoRoot, exportEnvPath);
    if (fs.existsSync(absEnvPath)) {
      const envJson = JSON.parse(fs.readFileSync(absEnvPath, "utf8"));
      const setVar = (key, value) => {
        const existing = (envJson.values || []).find((v) => v.key === key);
        if (existing) {
          existing.value = value;
          existing.enabled = true;
        } else {
          envJson.values = envJson.values || [];
          envJson.values.push({ key, value, type: "default", enabled: true });
        }
      };
      setVar("userIdsJson", JSON.stringify(userIds));
      setVar("userRolesJson", JSON.stringify(userRoles));
      setVar("couponIdsJson", JSON.stringify(couponIds));
      fs.writeFileSync(absEnvPath, JSON.stringify(envJson, null, 2) + "\n", "utf8");
      console.log(`Exported IDs to Postman environment: ${absEnvPath}`);
    }
  }

  console.log(
    `[FR-17 DB] Seeded ${cases.length} TCs: users=${seededUsers}, coupons=${seededCoupons}, usages=${seededUsages}`
  );
}

async function cleanupCases(db, cases) {
  let totalUsers = 0;
  let totalCoupons = 0;
  let totalUsages = 0;

  for (const tc of cases) {
    const res = await deleteCaseData(db, tc);
    totalUsers += res.deletedUsers;
    totalCoupons += res.deletedCoupons;
    totalUsages += res.deletedUsages;
  }

  console.log(
    `[FR-17 DB] Cleaned ${cases.length} TCs: users=${totalUsers}, coupons=${totalCoupons}, usages=${totalUsages}`
  );
}

async function verifyCases(db, cases, jsonOutput) {
  const results = [];
  let passed = 0;
  let failed = 0;

  for (const tc of cases) {
    if (!tc.dbPostCheck) continue;
    const checks = [];
    const check = tc.dbPostCheck;

    const toArr = (v) => (Array.isArray(v) ? v : v ? [v] : []);

    // 1. couponExists (supports optional inline fields and idNotEqual)
    for (const item of toArr(check.couponExists)) {
      const row = await dbGet(db, "SELECT * FROM coupons WHERE code = ?", [item.code]);
      const actualExists = Boolean(row);
      const expectedExists =
        item.expectedExists !== undefined ? item.expectedExists : item.expected;
      const ok = actualExists === expectedExists;
      checks.push({
        type: "couponExists",
        code: item.code,
        expected: expectedExists,
        actual: actualExists,
        pass: ok,
      });
      if (row && item.fields) {
        for (const [k, expectedVal] of Object.entries(item.fields)) {
          const actualVal = row[k];
          checks.push({
            type: "couponFieldEquals",
            code: item.code,
            field: k,
            expected: expectedVal,
            actual: actualVal,
            pass: actualVal === expectedVal,
          });
        }
      }
      if (row && item.idNotEqual !== undefined) {
        checks.push({
          type: "couponIdNotEqual",
          code: item.code,
          expected: `!== ${item.idNotEqual}`,
          actual: row.id,
          pass: row.id !== item.idNotEqual,
        });
      }
    }

    // 1b. noNullCodeInserted
    if (check.noNullCodeInserted) {
      const nullRow = await dbGet(
        db,
        "SELECT COUNT(*) AS cnt FROM coupons WHERE code IS NULL OR TRIM(code) = ''"
      );
      const cnt = nullRow ? nullRow.cnt : 0;
      checks.push({
        type: "noNullCodeInserted",
        expected: 0,
        actual: cnt,
        pass: cnt === 0,
      });
    }

    // 2. couponFieldEquals
    for (const item of toArr(check.couponFieldEquals)) {
      const row = await dbGet(db, "SELECT * FROM coupons WHERE code = ?", [item.code]);
      if (!row) {
        checks.push({
          type: "couponFieldEquals",
          code: item.code,
          expected: item.fields,
          actual: null,
          pass: false,
        });
      } else {
        for (const [k, expectedVal] of Object.entries(item.fields || {})) {
          const actualVal = row[k];
          const ok = actualVal === expectedVal;
          checks.push({
            type: "couponFieldEquals",
            code: item.code,
            field: k,
            expected: expectedVal,
            actual: actualVal,
            pass: ok,
          });
        }
      }
    }

    // 3. usageCountByPair
    for (const item of toArr(check.usageCountByPair)) {
      const cCode = item.couponCode || item.code;
      const coupon = await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [cCode]);
      const user = await dbGet(db, "SELECT id FROM users WHERE email = ?", [item.userEmail]);
      let actualCount = 0;
      if (coupon && user) {
        const cnt = await dbGet(
          db,
          "SELECT COUNT(*) AS cnt FROM coupon_usage WHERE coupon_id = ? AND user_id = ?",
          [coupon.id, user.id]
        );
        actualCount = cnt ? cnt.cnt : 0;
      }
      checks.push({
        type: "usageCountByPair",
        couponCode: cCode,
        userEmail: item.userEmail,
        expected: item.expectedCount,
        actual: actualCount,
        pass: actualCount === item.expectedCount,
      });
    }

    // 4. usageCountByCoupon
    for (const item of toArr(check.usageCountByCoupon)) {
      const cCode = item.couponCode || item.code;
      const coupon = await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [cCode]);
      let actualCount = 0;
      if (coupon) {
        const cnt = await dbGet(
          db,
          "SELECT COUNT(*) AS cnt FROM coupon_usage WHERE coupon_id = ?",
          [coupon.id]
        );
        actualCount = cnt ? cnt.cnt : 0;
      }
      checks.push({
        type: "usageCountByCoupon",
        couponCode: cCode,
        expected: item.expectedCount,
        actual: actualCount,
        pass: actualCount === item.expectedCount,
      });
    }

    // 4b. usageCountByUser (detects orphaned coupon_usage rows even after coupon row is deleted)
    for (const item of toArr(check.usageCountByUser)) {
      const user = await dbGet(db, "SELECT id FROM users WHERE email = ?", [item.userEmail]);
      let actualCount = 0;
      if (user) {
        const cnt = await dbGet(
          db,
          "SELECT COUNT(*) AS cnt FROM coupon_usage WHERE user_id = ?",
          [user.id]
        );
        actualCount = cnt ? cnt.cnt : 0;
      }
      checks.push({
        type: "usageCountByUser",
        userEmail: item.userEmail,
        expected: item.expectedCount,
        actual: actualCount,
        pass: actualCount === item.expectedCount,
      });
    }

    // 5. tableIntact
    if (check.tableIntact) {
      const protectedRows = await dbAll(
        db,
        `SELECT code FROM coupons WHERE code IN ('SAVE10', 'BIGBUY', 'VIP100', 'EXPIRED')`
      );
      const ok = protectedRows.length === 4;
      checks.push({
        type: "tableIntact",
        expected: 4,
        actual: protectedRows.length,
        pass: ok,
      });
    }

    const tcPass = checks.every((c) => c.pass);
    if (tcPass) passed++;
    else failed++;
    results.push({ id: tc.id, api: tc.api, pass: tcPass, checks });
  }

  const summary = {
    totalChecked: results.length,
    passed,
    failed,
    results,
  };

  if (jsonOutput) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`[FR-17 DB] Verify: ${passed}/${results.length} PASS, ${failed} FAIL`);
    for (const r of results.filter((x) => !x.pass)) {
      console.log(`  FAIL ${r.id}:`, JSON.stringify(r.checks.filter((c) => !c.pass)));
    }
  }
}

async function showStatus(db, allCases) {
  const allEmails = new Set();
  const allCodes = new Set();
  for (const tc of allCases) {
    for (const u of (tc.dbSeed && tc.dbSeed.users) || []) {
      if (!PROTECTED_EMAILS.has(u.email)) allEmails.add(u.email);
    }
    for (const code of collectCaseCouponCodes(tc)) {
      allCodes.add(code);
    }
  }

  const emailList = Array.from(allEmails);
  const codeList = Array.from(allCodes);

  let foundUsers = 0;
  const usageIdSet = new Set();
  for (const e of emailList) {
    const r = await dbGet(db, "SELECT id FROM users WHERE email = ?", [e]);
    if (r) {
      foundUsers++;
      const uRows = await dbAll(db, "SELECT id FROM coupon_usage WHERE user_id = ?", [r.id]);
      for (const ur of uRows) usageIdSet.add(ur.id);
    }
  }
  let foundCoupons = 0;
  for (const c of codeList) {
    const r = await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [c]);
    if (r) {
      foundCoupons++;
      const uRows = await dbAll(db, "SELECT id FROM coupon_usage WHERE coupon_id = ?", [r.id]);
      for (const ur of uRows) usageIdSet.add(ur.id);
    }
  }
  const foundUsages = usageIdSet.size;

  const protUsers = await dbAll(
    db,
    "SELECT email FROM users WHERE email IN ('admin@eshop.com', 'test@eshop.com')"
  );
  const protCoupons = await dbAll(
    db,
    "SELECT code FROM coupons WHERE code IN ('SAVE10', 'BIGBUY', 'VIP100', 'EXPIRED')"
  );

  console.log("[FR-17 DB] Status:");
  console.log(`  FR-17 Test Users   : ${foundUsers}/${emailList.length}`);
  console.log(`  FR-17 Test Coupons : ${foundCoupons}/${codeList.length}`);
  console.log(`  FR-17 Test Usages  : ${foundUsages}`);
  console.log(
    `  Protected SUT Data : users=${protUsers.length}/2, coupons=${protCoupons.length}/4`
  );
}

async function main() {
  const { command, tcId, apiFilter, jsonOutput, exportEnvPath } = parseArgs(process.argv);
  if (!command || !["seed", "cleanup", "verify", "status"].includes(command)) {
    console.error(
      "Usage: node fr17-db-manager.js <seed|cleanup|verify|status> [--tc <ID>] [--api get-coupons|create-coupon|delete-coupon] [--export-env <path>] [--json]"
    );
    process.exit(1);
  }

  const data = loadTestData();
  const targetCases = selectTargetCases(data.testCases, tcId, apiFilter);
  const db = await openDb();
  try {
    if (command === "seed") {
      await seedCases(db, targetCases, exportEnvPath);
    } else if (command === "cleanup") {
      await cleanupCases(db, targetCases);
    } else if (command === "verify") {
      await verifyCases(db, targetCases, jsonOutput);
    } else if (command === "status") {
      await showStatus(db, data.testCases);
    }
  } finally {
    await closeDb(db);
  }
}

main().catch((err) => {
  console.error("[FR-17 DB] Error:", err.message);
  process.exit(1);
});
