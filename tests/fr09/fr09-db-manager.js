#!/usr/bin/env node
/**
 * FR-09 Independent Database Test Data Manager (Direct SQLite)
 *
 * Principles:
 *  - Every test case (40 for POST /api/apply-coupon + 40 for POST /api/coupon-usage = 80 TCs:
 *    70 AI-generated + 10 student-extended) seeds its own isolated records (users, coupons,
 *    coupon_usage) directly in SQLite without chaining HTTP requests to build preconditions.
 *  - Never modifies default SUT seed accounts (admin@eshop.com, test@eshop.com)
 *    or default SUT seed coupons (SAVE10, BIGBUY, VIP100, EXPIRED).
 *  - Supports per-TC, per-API, or full-suite seed, cleanup, verify, and status commands.
 *
 * Usage:
 *  node submission/tests/fr09/fr09-db-manager.js seed [--tc FR09-AC-TC01] [--api apply-coupon|coupon-usage]
 *  node submission/tests/fr09/fr09-db-manager.js cleanup [--tc FR09-AC-TC01] [--api apply-coupon|coupon-usage]
 *  node submission/tests/fr09/fr09-db-manager.js verify [--tc FR09-CU-TC13] [--api apply-coupon|coupon-usage]
 *  node submission/tests/fr09/fr09-db-manager.js status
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
const testDataPath = path.join(__dirname, "fr09-testdata.json");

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
    if (!["apply-coupon", "coupon-usage"].includes(apiFilter)) {
      throw new Error(`Invalid --api value '${apiFilter}'. Use 'apply-coupon' or 'coupon-usage'.`);
    }
    list = list.filter((tc) => tc.api === apiFilter);
  }
  if (tcId) {
    list = list.filter((tc) => tc.id === tcId);
    if (list.length === 0) {
      throw new Error(`Test case '${tcId}' not found in fr09-testdata.json`);
    }
  }
  return list;
}

function resolveExpiredAt(coupon) {
  if (typeof coupon.expiredAtOffsetSec === "number") {
    return new Date(Date.now() + coupon.expiredAtOffsetSec * 1000).toISOString();
  }
  return coupon.expired_at || "2099-12-31";
}

async function deleteCaseData(db, tc) {
  const seed = tc.dbSeed || { users: [], coupons: [], usages: [] };
  let deletedUsages = 0;
  let deletedCoupons = 0;
  let deletedUsers = 0;

  for (const u of seed.users || []) {
    if (PROTECTED_EMAILS.has(u.email)) continue;
    const row = await dbGet(db, "SELECT id FROM users WHERE email = ?", [u.email]);
    if (row) {
      const rUsage = await dbRun(db, "DELETE FROM coupon_usage WHERE user_id = ?", [row.id]);
      deletedUsages += rUsage.changes;
      const rUser = await dbRun(db, "DELETE FROM users WHERE id = ?", [row.id]);
      deletedUsers += rUser.changes;
    }
  }

  for (const c of seed.coupons || []) {
    if (PROTECTED_COUPON_CODES.has(c.code)) continue;
    const row = await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [c.code]);
    if (row) {
      const rUsage = await dbRun(db, "DELETE FROM coupon_usage WHERE coupon_id = ?", [row.id]);
      deletedUsages += rUsage.changes;
      const rCoupon = await dbRun(db, "DELETE FROM coupons WHERE id = ?", [row.id]);
      deletedCoupons += rCoupon.changes;
    }
  }

  return { deletedUsers, deletedCoupons, deletedUsages };
}

async function seedCases(db, cases) {
  let seededUsers = 0;
  let seededCoupons = 0;
  let seededUsages = 0;

  for (const tc of cases) {
    const seed = tc.dbSeed || { users: [], coupons: [], usages: [] };

    // Guard protected SUT records
    for (const u of seed.users || []) {
      if (PROTECTED_EMAILS.has(u.email)) {
        throw new Error(`Refusing to modify protected SUT email: ${u.email}`);
      }
    }
    for (const c of seed.coupons || []) {
      if (PROTECTED_COUPON_CODES.has(c.code)) {
        throw new Error(`Refusing to modify protected SUT coupon: ${c.code}`);
      }
    }

    // Idempotent cleanup of prior rows for this TC
    await deleteCaseData(db, tc);

    const userIdByEmail = {};
    for (const u of seed.users || []) {
      const res = await dbRun(
        db,
        `INSERT INTO users (name, email, password, role, login_attempts, locked_until, reset_token)
         VALUES (?, ?, ?, ?, 0, NULL, NULL)`,
        [u.name, u.email, u.password, u.role || "user"],
      );
      userIdByEmail[u.email] = res.lastID;
      seededUsers++;
    }

    const couponIdByCode = {};
    for (const c of seed.coupons || []) {
      const expiredAt = resolveExpiredAt(c);
      const res = await dbRun(
        db,
        `INSERT INTO coupons (code, type, discount_value, min_order_amount, expired_at, is_active, max_uses_per_user)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          c.code,
          c.type || "percent",
          c.discount_value,
          c.min_order_amount ?? 0,
          expiredAt,
          c.is_active ?? 1,
          c.max_uses_per_user ?? 1,
        ],
      );
      couponIdByCode[c.code] = res.lastID;
      seededCoupons++;
    }

    for (const usage of seed.usages || []) {
      const couponId = couponIdByCode[usage.couponCode];
      const userId = userIdByEmail[usage.userEmail];
      if (!couponId || !userId) {
        throw new Error(
          `Cannot seed usage in ${tc.id}: missing coupon '${usage.couponCode}' or user '${usage.userEmail}'`,
        );
      }
      const count = usage.count || 1;
      for (let i = 0; i < count; i++) {
        await dbRun(
          db,
          "INSERT INTO coupon_usage (coupon_id, user_id) VALUES (?, ?)",
          [couponId, userId],
        );
        seededUsages++;
      }
    }
  }

  console.log(
    `[SEED] Seeded ${seededUsers} user(s), ${seededCoupons} coupon(s), ${seededUsages} coupon_usage row(s) for ${cases.length} FR-09 TC(s) into ${dbPath}.`,
  );
}

async function cleanupCases(db, cases) {
  let totalUsers = 0;
  let totalCoupons = 0;
  let totalUsages = 0;

  for (const tc of cases) {
    const { deletedUsers, deletedCoupons, deletedUsages } = await deleteCaseData(db, tc);
    totalUsers += deletedUsers;
    totalCoupons += deletedCoupons;
    totalUsages += deletedUsages;
  }

  console.log(
    `[CLEANUP] Removed ${totalUsers} user(s), ${totalCoupons} coupon(s), ${totalUsages} coupon_usage row(s) for ${cases.length} FR-09 TC(s) from ${dbPath}.`,
  );
}

async function verifyCases(db, cases, jsonOutput) {
  const results = [];

  for (const tc of cases) {
    if (!tc.dbPostCheck) continue;
    const checks = [];
    const post = tc.dbPostCheck;

    for (const item of post.usageCountByPair || []) {
      const coupon = await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [item.couponCode]);
      const user = await dbGet(db, "SELECT id FROM users WHERE email = ?", [item.userEmail]);
      const rows =
        coupon && user
          ? await dbAll(
              db,
              "SELECT id, used_at FROM coupon_usage WHERE coupon_id = ? AND user_id = ?",
              [coupon.id, user.id],
            )
          : [];
      checks.push({
        check: `usage(${item.couponCode}, ${item.userEmail})`,
        expected: item.expectedCount,
        actual: rows.length,
        pass: rows.length === item.expectedCount,
      });
      if (item.requireUsedAt) {
        const hasTimestamp = rows.length > 0 && rows.every((r) => Boolean(r.used_at));
        checks.push({
          check: `used_at_populated(${item.couponCode})`,
          expected: true,
          actual: hasTimestamp,
          pass: hasTimestamp,
        });
      }
      if (item.forbidUsedAt) {
        const tampered = rows.some((r) => r.used_at === item.forbidUsedAt);
        checks.push({
          check: `used_at_not_overwritten(${item.couponCode})`,
          expected: `!= ${item.forbidUsedAt}`,
          actual: rows.map((r) => r.used_at).join(", ") || "none",
          pass: !tampered,
        });
      }
    }

    for (const item of post.usageCountByUser || []) {
      const user = await dbGet(db, "SELECT id FROM users WHERE email = ?", [item.userEmail]);
      const row = user
        ? await dbGet(db, "SELECT COUNT(*) as cnt FROM coupon_usage WHERE user_id = ?", [user.id])
        : { cnt: 0 };
      checks.push({
        check: `usage_by_user(${item.userEmail})`,
        expected: item.expectedCount,
        actual: row.cnt,
        pass: row.cnt === item.expectedCount,
      });
    }

    for (const item of post.usageCountByCoupon || []) {
      const coupon = await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [item.couponCode]);
      const row = coupon
        ? await dbGet(db, "SELECT COUNT(*) as cnt FROM coupon_usage WHERE coupon_id = ?", [coupon.id])
        : { cnt: 0 };
      checks.push({
        check: `usage_by_coupon(${item.couponCode})`,
        expected: item.expectedCount,
        actual: row.cnt,
        pass: row.cnt === item.expectedCount,
      });
    }

    for (const item of post.userRoleCheck || []) {
      const user = await dbGet(db, "SELECT role FROM users WHERE email = ?", [item.userEmail]);
      checks.push({
        check: `user_role(${item.userEmail})`,
        expected: item.expectedRole,
        actual: user ? user.role : null,
        pass: Boolean(user && user.role === item.expectedRole),
      });
    }

    const passed = checks.every((c) => c.pass);
    results.push({ tcId: tc.id, api: tc.api, passed, checks });
  }

  if (jsonOutput) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  let passCount = 0;
  for (const r of results) {
    if (r.passed) passCount++;
    const tag = r.passed ? "PASS" : "FAIL";
    console.log(`[VERIFY][${tag}] ${r.tcId} (${r.api})`);
    for (const c of r.checks) {
      console.log(
        `   - ${c.pass ? "OK" : "NG"} ${c.check}: expected=${c.expected}, actual=${c.actual}`,
      );
    }
  }
  console.log(`[VERIFY] Summary: ${passCount}/${results.length} DB post-checks passed.`);
}

async function statusCases(db, testCases) {
  const allEmails = new Set();
  const allCodes = new Set();
  for (const tc of testCases) {
    for (const u of (tc.dbSeed && tc.dbSeed.users) || []) allEmails.add(u.email);
    for (const c of (tc.dbSeed && tc.dbSeed.coupons) || []) allCodes.add(c.code);
  }

  let presentUsers = 0;
  const userIds = [];
  for (const email of allEmails) {
    const row = await dbGet(db, "SELECT id FROM users WHERE email = ?", [email]);
    if (row) {
      presentUsers++;
      userIds.push(row.id);
    }
  }

  let presentCoupons = 0;
  const couponIds = [];
  for (const code of allCodes) {
    const row = await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [code]);
    if (row) {
      presentCoupons++;
      couponIds.push(row.id);
    }
  }

  let presentUsages = 0;
  if (userIds.length > 0 || couponIds.length > 0) {
    const clauses = [];
    const params = [];
    if (userIds.length > 0) {
      clauses.push(`user_id IN (${userIds.map(() => "?").join(",")})`);
      params.push(...userIds);
    }
    if (couponIds.length > 0) {
      clauses.push(`coupon_id IN (${couponIds.map(() => "?").join(",")})`);
      params.push(...couponIds);
    }
    const row = await dbGet(
      db,
      `SELECT COUNT(*) as cnt FROM coupon_usage WHERE ${clauses.join(" OR ")}`,
      params,
    );
    presentUsages = row ? row.cnt : 0;
  }

  let protectedUsersOk = 0;
  for (const email of PROTECTED_EMAILS) {
    const row = await dbGet(db, "SELECT id FROM users WHERE email = ?", [email]);
    if (row) protectedUsersOk++;
  }
  let protectedCouponsOk = 0;
  for (const code of PROTECTED_COUPON_CODES) {
    const row = await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [code]);
    if (row) protectedCouponsOk++;
  }

  console.log(`[STATUS] Database: ${dbPath}`);
  console.log(`[STATUS] FR-09 Test Users present:    ${presentUsers}/${allEmails.size}`);
  console.log(`[STATUS] FR-09 Test Coupons present:  ${presentCoupons}/${allCodes.size}`);
  console.log(`[STATUS] FR-09 Coupon Usages present: ${presentUsages}`);
  console.log(
    `[STATUS] Protected SUT defaults intact: users=${protectedUsersOk}/${PROTECTED_EMAILS.size}, coupons=${protectedCouponsOk}/${PROTECTED_COUPON_CODES.size}`,
  );
}

async function exportEnvMaps(db, testCases, envPath) {
  const resolvedPath = path.resolve(process.cwd(), envPath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Environment file not found: ${resolvedPath}`);
  }

  const allEmails = new Set();
  const allCodes = new Set();
  for (const tc of testCases) {
    for (const u of (tc.dbSeed && tc.dbSeed.users) || []) allEmails.add(u.email);
    for (const c of (tc.dbSeed && tc.dbSeed.coupons) || []) allCodes.add(c.code);
  }

  const userIds = {};
  const userRoles = {};
  for (const email of allEmails) {
    const row = await dbGet(db, "SELECT id, role FROM users WHERE email = ?", [email]);
    if (row) {
      userIds[email] = row.id;
      userRoles[email] = row.role || "user";
    }
  }

  const couponIds = {};
  for (const code of allCodes) {
    const row = await dbGet(db, "SELECT id FROM coupons WHERE code = ?", [code]);
    if (row) {
      couponIds[code] = row.id;
    }
  }

  const envJson = JSON.parse(fs.readFileSync(resolvedPath, "utf8"));
  const upsertVar = (key, value) => {
    const existing = (envJson.values || []).find((v) => v.key === key);
    if (existing) {
      existing.value = value;
      existing.enabled = true;
    } else {
      envJson.values = envJson.values || [];
      envJson.values.push({ key, value, type: "default", enabled: true });
    }
  };

  upsertVar("userIdsJson", JSON.stringify(userIds));
  upsertVar("userRolesJson", JSON.stringify(userRoles));
  upsertVar("couponIdsJson", JSON.stringify(couponIds));

  fs.writeFileSync(resolvedPath, JSON.stringify(envJson, null, 2) + "\n", "utf8");
  console.log(
    `[ENV] Exported ${Object.keys(userIds).length} user IDs and ${Object.keys(couponIds).length} coupon IDs to ${resolvedPath}.`,
  );
}

async function main() {
  const { command, tcId, apiFilter, jsonOutput, exportEnvPath } = parseArgs(process.argv);
  if (!["seed", "cleanup", "verify", "status", "export-env"].includes(command)) {
    console.error(
      "Usage: node fr09-db-manager.js <seed|cleanup|verify|status|export-env> [--tc <TC_ID>] [--api apply-coupon|coupon-usage] [--export-env <env.json>] [--json]",
    );
    process.exit(1);
  }

  const data = loadTestData();
  const targetCases = selectTargetCases(data.testCases, tcId, apiFilter);
  const db = await openDb();
  try {
    if (command === "seed") {
      await seedCases(db, targetCases);
      if (exportEnvPath) {
        await exportEnvMaps(db, data.testCases, exportEnvPath);
      }
    } else if (command === "export-env") {
      const targetEnv =
        exportEnvPath || path.join(__dirname, "EShop-Local-FR09.postman_environment.json");
      await exportEnvMaps(db, data.testCases, targetEnv);
    } else if (command === "cleanup") {
      await cleanupCases(db, targetCases);
    } else if (command === "verify") {
      await verifyCases(db, targetCases, jsonOutput);
    } else if (command === "status") {
      await statusCases(db, data.testCases);
    }
  } finally {
    await closeDb(db);
  }
}

main().catch((err) => {
  console.error("[ERROR]", err.message);
  process.exit(1);
});
