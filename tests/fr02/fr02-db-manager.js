#!/usr/bin/env node
/**
 * FR-02 Independent Database Test Data Manager (Direct SQLite)
 *
 * Principles:
 *  - Every test case seeds its own isolated user record directly in SQLite
 *    without chaining HTTP requests to build preconditions.
 *  - Never modifies default SUT seed accounts (admin@eshop.com, test@eshop.com).
 *  - Supports per-TC or full-suite seed, cleanup, verify, and status commands.
 *
 * Usage:
 *  node submission/tests/fr02/fr02-db-manager.js seed [--tc FR02-TC15]
 *  node submission/tests/fr02/fr02-db-manager.js cleanup [--tc FR02-TC15]
 *  node submission/tests/fr02/fr02-db-manager.js verify [--tc FR02-TC13]
 *  node submission/tests/fr02/fr02-db-manager.js status
 */

const path = require("path");
const fs = require("fs");

// Resolve sqlite3 from eshop-sut/backend/node_modules so zero extra installs are needed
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
const testDataPath = path.join(__dirname, "fr02-testdata.json");

const PROTECTED_EMAILS = new Set(["admin@eshop.com", "test@eshop.com"]);

function loadTestData() {
  return JSON.parse(fs.readFileSync(testDataPath, "utf8"));
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const command = args[0];
  let tcId = null;
  for (let i = 1; i < args.length; i++) {
    if (args[i] === "--tc" && args[i + 1]) {
      tcId = args[i + 1];
      i++;
    }
  }
  return { command, tcId };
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

function selectTargetCases(testCases, tcId) {
  if (!tcId) return testCases;
  const found = testCases.filter((tc) => tc.id === tcId);
  if (found.length === 0) {
    throw new Error(`Test case '${tcId}' not found in fr02-testdata.json`);
  }
  return found;
}

function getSeedList(tc) {
  if (!tc.dbSeed) return [];
  return Array.isArray(tc.dbSeed) ? tc.dbSeed : [tc.dbSeed];
}

async function seedCases(db, cases) {
  let seededCount = 0;
  for (const tc of cases) {
    for (const seed of getSeedList(tc)) {
      const {
        name,
        email,
        password,
        role = "user",
        login_attempts = 0,
        lockedUntilOffsetSec = null,
        reset_token = null,
      } = seed;

      if (PROTECTED_EMAILS.has(email)) {
        throw new Error(`Refusing to modify protected SUT email: ${email}`);
      }

      const lockedUntil =
        typeof lockedUntilOffsetSec === "number"
          ? new Date(Date.now() + lockedUntilOffsetSec * 1000).toISOString()
          : null;

      // Idempotent: remove any previous row for this TC before inserting
      await dbRun(db, "DELETE FROM users WHERE email = ?", [email]);
      await dbRun(
        db,
        `INSERT INTO users (name, email, password, role, login_attempts, locked_until, reset_token)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, email, password, role, login_attempts, lockedUntil, reset_token],
      );
      seededCount++;
    }
  }
  console.log(
    `[SEED] Successfully seeded ${seededCount} isolated FR-02 test user(s) into ${dbPath}.`,
  );
}

async function cleanupCases(db, cases) {
  let deletedCount = 0;
  for (const tc of cases) {
    for (const seed of getSeedList(tc)) {
      const email = seed.email;
      if (PROTECTED_EMAILS.has(email)) continue;
      const res = await dbRun(db, "DELETE FROM users WHERE email = ?", [email]);
      deletedCount += res.changes;
    }
  }
  console.log(
    `[CLEANUP] Removed ${deletedCount} FR-02 test user row(s) from ${dbPath}.`,
  );
}

async function verifyCases(db, cases) {
  const results = [];
  for (const tc of cases) {
    for (const seed of getSeedList(tc)) {
      const row = await dbGet(
        db,
        "SELECT id, email, role, password, login_attempts, locked_until FROM users WHERE email = ?",
        [seed.email],
      );
      const entry = {
        tcId: tc.id,
        email: seed.email.length > 48
          ? seed.email.slice(0, 45) + "..."
          : seed.email,
        exists: Boolean(row),
        login_attempts: row ? row.login_attempts : null,
        locked_until: row ? row.locked_until : null,
        lockDeltaSec:
          row && row.locked_until
            ? Math.round((new Date(row.locked_until).getTime() - Date.now()) / 1000)
            : null,
        checks: [],
      };

      const postCheck =
        tc.dbPostCheck && tc.dbPostCheck.byEmail
          ? tc.dbPostCheck.byEmail[seed.email] || null
          : tc.dbPostCheck;

      if (row && postCheck) {
        const p = postCheck;
        if (typeof p.login_attempts === "number") {
          entry.checks.push({
            field: "login_attempts",
            expected: p.login_attempts,
            actual: row.login_attempts,
            pass: row.login_attempts === p.login_attempts,
          });
        }
        if (typeof p.min_login_attempts === "number") {
          entry.checks.push({
            field: "min_login_attempts",
            expected: `>= ${p.min_login_attempts}`,
            actual: row.login_attempts,
            pass: row.login_attempts >= p.min_login_attempts,
          });
        }
        if (p.locked_until === null) {
          entry.checks.push({
            field: "locked_until",
            expected: null,
            actual: row.locked_until,
            pass: row.locked_until === null,
          });
        }
        if (Array.isArray(p.lockedDurationSecRange)) {
          const [minS, maxS] = p.lockedDurationSecRange;
          const delta = entry.lockDeltaSec;
          entry.checks.push({
            field: "lockedDurationSec",
            expected: `${minS}s..${maxS}s`,
            actual: delta !== null ? `${delta}s` : null,
            pass: delta !== null && delta >= minS && delta <= maxS,
          });
        }
        if (p.mustRemainLocked) {
          const active =
            row.locked_until !== null && new Date(row.locked_until) > new Date();
          entry.checks.push({
            field: "mustRemainLocked",
            expected: true,
            actual: active,
            pass: active,
          });
        }
        if (p.role) {
          entry.checks.push({
            field: "role",
            expected: p.role,
            actual: row.role,
            pass: row.role === p.role,
          });
        }
        if (p.checkPasswordNotPlaintext) {
          const isPlaintext = row.password === p.plaintextSample;
          entry.checks.push({
            field: "SEC-01_password_hashed",
            expected: "hashed (not plaintext)",
            actual: isPlaintext ? "PLAINTEXT" : "hashed",
            pass: !isPlaintext,
          });
          if (p.auditSutUserEmail) {
            const sutRow = await dbGet(
              db,
              "SELECT email, password FROM users WHERE email = ?",
              [p.auditSutUserEmail],
            );
            const sutIsPlaintext =
              sutRow !== null && sutRow.password === p.sutPlaintextSample;
            entry.checks.push({
              field: `SEC-01_sut_user_${p.auditSutUserEmail}`,
              expected: "hashed (not plaintext)",
              actual: sutRow
                ? sutIsPlaintext
                  ? "PLAINTEXT"
                  : "hashed"
                : "NOT_FOUND",
              pass: sutRow !== null && !sutIsPlaintext,
            });
          }
        }
      }
      results.push(entry);
    }
  }
  console.log(JSON.stringify(results, null, 2));
}

async function showStatus(db, allCases) {
  const fr02Emails = allCases.flatMap((tc) => getSeedList(tc).map((s) => s.email));
  const placeholders = fr02Emails.map(() => "?").join(", ");
  const fr02Rows = await dbAll(
    db,
    `SELECT id, email, role, login_attempts, locked_until FROM users WHERE email IN (${placeholders}) ORDER BY id`,
    fr02Emails,
  );
  const protectedRows = await dbAll(
    db,
    `SELECT id, email, role, login_attempts, locked_until FROM users WHERE email IN ('admin@eshop.com', 'test@eshop.com') ORDER BY id`,
  );
  console.log(`[STATUS] Database: ${dbPath}`);
  console.log(`[STATUS] Protected SUT default users present: ${protectedRows.length}/2`);
  console.log(`[STATUS] Active FR-02 test users in DB: ${fr02Rows.length}/${fr02Emails.length}`);
  if (fr02Rows.length > 0) {
    for (const r of fr02Rows) {
      const displayEmail =
        r.email.length > 52 ? r.email.slice(0, 49) + "..." : r.email;
      console.log(
        `  - id=${r.id} | ${displayEmail} | role=${r.role} | attempts=${r.login_attempts} | locked_until=${r.locked_until}`,
      );
    }
  }
}

async function main() {
  const { command, tcId } = parseArgs(process.argv);
  if (!["seed", "cleanup", "verify", "status"].includes(command)) {
    console.error(
      "Usage: node fr02-db-manager.js <seed|cleanup|verify|status> [--tc FR02-TCxx]",
    );
    process.exit(1);
  }

  const data = loadTestData();
  const targetCases = selectTargetCases(data.testCases, tcId);
  const db = await openDb();
  try {
    if (command === "seed") {
      await seedCases(db, targetCases);
    } else if (command === "cleanup") {
      await cleanupCases(db, targetCases);
    } else if (command === "verify") {
      await verifyCases(db, targetCases);
    } else if (command === "status") {
      await showStatus(db, data.testCases);
    }
  } finally {
    await closeDb(db);
  }
}

main().catch((err) => {
  console.error("[ERROR]", err.message);
  process.exit(1);
});
