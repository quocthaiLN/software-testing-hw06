#!/usr/bin/env node
/**
 * FR-17 Automated Newman Execution & Per-Testcase JSON Aggregator
 *
 * Workflow:
 *  1. Warm up Newman CLI (`npx --yes newman --version`).
 *  2. Seed 120 isolated FR-17 test cases directly into SQLite and export dynamic IDs
 *     into postman/EShop-Local.postman_environment.json (`fr17-db-manager.js seed --export-env`).
 *  3. Execute Postman Collection via Newman on http://localhost:3000 and export raw JSON
 *     (`results/fr17-newman-raw.json`).
 *  4. Immediately verify DB post-conditions (`fr17-db-manager.js verify --json`).
 *  5. Cleanup isolated test data (`fr17-db-manager.js cleanup`, unless `--no-cleanup`).
 *  6. Aggregate Newman JSON + DB verification JSON into per-testcase JSON report
 *     (`results/fr17-testcases-results.json`) for all 120 test cases (40 GET + 40 POST + 40 DELETE)
 *     and print a consolidated summary table to stdout.
 *
 * Usage:
 *  node submission/tests/fr17/run-fr17-newman.js [--no-cleanup] [--strict]
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const fr17Dir = __dirname;
const repoRoot = path.resolve(fr17Dir, "../../..");
const dbManagerPath = path.join(fr17Dir, "fr17-db-manager.js");
const testDataPath = path.join(fr17Dir, "fr17-testdata.json");
const collectionPath = path.join(
  fr17Dir,
  "postman/FR17-Coupon-Management.postman_collection.json"
);
const environmentPath = path.join(
  fr17Dir,
  "postman/EShop-Local.postman_environment.json"
);
const resultsDir = path.join(fr17Dir, "results");
const rawNewmanJsonPath = path.join(resultsDir, "fr17-newman-raw.json");
const htmlReportPath = path.join(resultsDir, "fr17-newman-report.html");
const tcSummaryJsonPath = path.join(resultsDir, "fr17-testcases-results.json");

const args = new Set(process.argv.slice(2));
const noCleanup = args.has("--no-cleanup");
const strictExit = args.has("--strict");

function runCmd(cmd, cmdArgs, options = {}) {
  return spawnSync(cmd, cmdArgs, {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
    ...options,
  });
}

function buildItemFolderMap(collection) {
  const map = new Map();
  function walk(items, folderPath) {
    for (const item of items || []) {
      if (Array.isArray(item.item)) {
        const nextPath = folderPath ? `${folderPath} / ${item.name}` : item.name;
        walk(item.item, nextPath);
      } else if (item.name) {
        map.set(item.name, folderPath || "Root");
      }
    }
  }
  walk(collection.item, "");
  return map;
}

function extractTcId(requestName) {
  const match = String(requestName || "").match(/^(FR17-(?:GET|POST|DEL)-TC\d{2})/);
  return match ? match[1] : requestName;
}

function extractHeader(headers, name) {
  const target = name.toLowerCase();
  const found = (headers || []).find(
    (h) => h && typeof h.key === "string" && h.key.toLowerCase() === target
  );
  return found ? found.value : null;
}

function formatUrl(urlObj) {
  if (!urlObj) return "";
  if (typeof urlObj === "string") return urlObj;
  const protocol = urlObj.protocol ? `${urlObj.protocol}://` : "";
  const host = Array.isArray(urlObj.host) ? urlObj.host.join(".") : urlObj.host || "";
  const port = urlObj.port ? `:${urlObj.port}` : "";
  const pathPart = Array.isArray(urlObj.path) ? `/${urlObj.path.join("/")}` : "";
  return `${protocol}${host}${port}${pathPart}`;
}

function aggregateResults(rawReport, dbVerifyEntries, testData, collection) {
  const folderMap = buildItemFolderMap(collection);
  const dbByTc = new Map();
  for (const entry of dbVerifyEntries) {
    dbByTc.set(entry.id || entry.tcId, entry);
  }

  const execsByTc = new Map();
  const executions = (rawReport.run && rawReport.run.executions) || [];
  let requestsWithStudentId = 0;

  for (const ex of executions) {
    const reqName = (ex.item && ex.item.name) || "UNKNOWN";
    const tcId = extractTcId(reqName);
    const studentIdHeader = extractHeader(
      ex.request && ex.request.header,
      "X-Student-Id"
    );
    if (studentIdHeader === "23120352") {
      requestsWithStudentId++;
    }

    const assertions = (ex.assertions || []).map((a) => ({
      name: a.assertion,
      status: a.error ? "FAIL" : "PASS",
      errorMessage: a.error ? a.error.message : null,
    }));

    const stepRecord = {
      requestName: reqName,
      folder: folderMap.get(reqName) || "Unknown",
      method: (ex.request && ex.request.method) || "GET",
      url: formatUrl(ex.request && ex.request.url),
      studentIdHeader,
      statusCode: ex.response ? ex.response.code : null,
      responseTimeMs: ex.response ? ex.response.responseTime : null,
      assertionsTotal: assertions.length,
      assertionsPassed: assertions.filter((a) => a.status === "PASS").length,
      assertionsFailed: assertions.filter((a) => a.status === "FAIL").length,
      assertions,
      requestError: ex.requestError ? ex.requestError.message : null,
    };

    if (!execsByTc.has(tcId)) {
      execsByTc.set(tcId, []);
    }
    execsByTc.get(tcId).push(stepRecord);
  }

  const tcResults = [];
  for (const tc of testData.testCases) {
    const steps = execsByTc.get(tc.id) || [];

    const uniqueAssertions = [];
    const seenAssertionKey = new Set();
    for (const s of steps) {
      for (const a of s.assertions) {
        const key = `${s.requestName}::${a.name}::${a.status}::${a.errorMessage || ""}`;
        if (!seenAssertionKey.has(key)) {
          seenAssertionKey.add(key);
          uniqueAssertions.push({ requestName: s.requestName, ...a });
        }
      }
    }

    const apiAssertionsTotal = uniqueAssertions.length;
    const apiAssertionsPassed = uniqueAssertions.filter(
      (a) => a.status === "PASS"
    ).length;
    const apiAssertionsFailed = uniqueAssertions.filter(
      (a) => a.status === "FAIL"
    ).length;
    const hasReqError = steps.some((s) => Boolean(s.requestError));
    const apiStatus =
      steps.length === 0
        ? "NOT_RUN"
        : apiAssertionsFailed === 0 && !hasReqError
        ? "PASS"
        : "FAIL";

    const dbEntry = dbByTc.get(tc.id) || null;
    const dbPassedFlag = dbEntry ? Boolean(dbEntry.pass ?? dbEntry.passed) : null;
    const dbStatus = !dbEntry ? "N/A" : dbPassedFlag ? "PASS" : "FAIL";
    const dbChecks = dbEntry ? dbEntry.checks || [] : [];

    const overallStatus =
      apiStatus === "PASS" && (dbStatus === "PASS" || dbStatus === "N/A")
        ? "PASS"
        : "FAIL";

    const failureReasons = [];
    for (const a of uniqueAssertions) {
      if (a.status === "FAIL") {
        failureReasons.push(`[API] ${a.name}: ${a.errorMessage}`);
      }
    }
    for (const c of dbChecks) {
      if (!c.pass) {
        const label = [c.type || c.check, c.code || c.couponCode || c.userEmail, c.field]
          .filter(Boolean)
          .join(":");
        failureReasons.push(
          `[DB] ${label}: expected=${JSON.stringify(c.expected)}, actual=${JSON.stringify(c.actual)}`
        );
      }
    }

    tcResults.push({
      id: tc.id,
      api: tc.api,
      endpoint: tc.endpoint,
      category: tc.category,
      technique: tc.technique,
      title: tc.title,
      httpStatuses: steps.map((s) => s.statusCode),
      requestCount: steps.length,
      apiAssertions: {
        total: apiAssertionsTotal,
        passed: apiAssertionsPassed,
        failed: apiAssertionsFailed,
      },
      apiStatus,
      dbStatus,
      overallStatus,
      failureReasons,
    });
  }

  const stats = (rawReport.run && rawReport.run.stats) || {};
  const summarize = (list) => ({
    total: list.length,
    apiPassed: list.filter((r) => r.apiStatus === "PASS").length,
    apiFailed: list.filter((r) => r.apiStatus === "FAIL").length,
    dbChecked: list.filter((r) => r.dbStatus !== "N/A").length,
    dbPassed: list.filter((r) => r.dbStatus === "PASS").length,
    dbFailed: list.filter((r) => r.dbStatus === "FAIL").length,
    overallPassed: list.filter((r) => r.overallStatus === "PASS").length,
    overallFailed: list.filter((r) => r.overallStatus === "FAIL").length,
  });

  const getList = tcResults.filter((r) => r.api === "get-coupons");
  const postList = tcResults.filter((r) => r.api === "create-coupon");
  const delList = tcResults.filter((r) => r.api === "delete-coupon");

  return {
    generatedAt: new Date().toISOString(),
    feature: testData.feature,
    studentId: testData.studentId,
    baseUrl: testData.baseUrl,
    collection: path.relative(repoRoot, collectionPath),
    environment: path.relative(repoRoot, environmentPath),
    newmanStats: {
      requestsTotal: stats.requests ? stats.requests.total : executions.length,
      requestsFailed: stats.requests ? stats.requests.failed : 0,
      requestsWithStudentId,
      prerequestScriptsTotal: stats.prerequestScripts
        ? stats.prerequestScripts.total
        : 0,
      testScriptsTotal: stats.testScripts ? stats.testScripts.total : 0,
      assertionsTotal: stats.assertions ? stats.assertions.total : 0,
      assertionsFailed: stats.assertions ? stats.assertions.failed : 0,
      assertionsPassed:
        (stats.assertions ? stats.assertions.total : 0) -
        (stats.assertions ? stats.assertions.failed : 0),
    },
    summary: {
      all: summarize(tcResults),
      getCoupons: summarize(getList),
      createCoupon: summarize(postList),
      deleteCoupon: summarize(delList),
    },
    testCases: tcResults,
  };
}

function main() {
  fs.mkdirSync(resultsDir, { recursive: true });

  console.log("[1/6] Warming up Newman CLI...");
  const ver = runCmd("newman", ["--version"]);
  if (ver.status !== 0) {
    console.error("[ERROR] Newman CLI unavailable:", ver.stderr || ver.stdout);
    process.exit(1);
  }
  console.log(`      Newman version: ${(ver.stdout || "").trim()}`);

  console.log("[2/6] Seeding 120 FR-17 test cases & exporting IDs to Postman environment...");
  const seedRes = runCmd("node", [
    dbManagerPath,
    "seed",
    "--export-env",
    environmentPath,
  ]);
  if (seedRes.status !== 0) {
    console.error("[ERROR] DB seed failed:", seedRes.stderr || seedRes.stdout);
    process.exit(1);
  }
  process.stdout.write(
    seedRes.stdout
      .split("\n")
      .filter(Boolean)
      .map((l) => `      ${l}`)
      .join("\n") + "\n"
  );

  console.log("[3/6] Executing FR-17 Postman Collection via Newman (JSON & HTMLextra)...");
  const newmanRes = runCmd("newman", [
    "run",
    collectionPath,
    "-e",
    environmentPath,
    "--reporters",
    "json,htmlextra",
    "--reporter-json-export",
    rawNewmanJsonPath,
    "--reporter-htmlextra-export",
    htmlReportPath,
    "--reporter-htmlextra-title",
    "FR-17: Coupon Management (CRUD) — Newman Report (23120352)",
    "--suppress-exit-code",
  ]);
  if (!fs.existsSync(rawNewmanJsonPath)) {
    console.error(
      "[ERROR] Newman did not produce raw JSON report:",
      newmanRes.stderr || newmanRes.stdout
    );
    process.exit(1);
  }
  console.log(
    `      Raw Newman JSON saved: ${path.relative(repoRoot, rawNewmanJsonPath)}`
  );
  console.log(
    `      Newman HTML saved:     ${path.relative(repoRoot, htmlReportPath)}`
  );

  console.log("[4/6] Verifying SQLite DB post-conditions...");
  const verifyRes = runCmd("node", [dbManagerPath, "verify", "--json"]);
  let dbVerifyEntries = [];
  try {
    const parsed = JSON.parse(verifyRes.stdout || "{}");
    dbVerifyEntries = parsed.results || [];
    console.log(
      `      DB verification: ${parsed.passed}/${parsed.totalChecked} PASS (${parsed.failed} FAIL)`
    );
  } catch (err) {
    console.error("[WARN] Could not parse DB verify JSON:", err.message);
  }

  if (!noCleanup) {
    console.log("[5/6] Cleaning up isolated FR-17 test data...");
    const cleanRes = runCmd("node", [dbManagerPath, "cleanup"]);
    if (cleanRes.status !== 0) {
      console.error("[WARN] Cleanup returned non-zero:", cleanRes.stderr || cleanRes.stdout);
    } else {
      process.stdout.write(
        cleanRes.stdout
          .split("\n")
          .filter(Boolean)
          .map((l) => `      ${l}`)
          .join("\n") + "\n"
      );
    }
  } else {
    console.log("[5/6] Skipping cleanup (--no-cleanup).");
  }

  console.log("[6/6] Aggregating per-testcase JSON report...");
  const rawReport = JSON.parse(fs.readFileSync(rawNewmanJsonPath, "utf8"));
  const testData = JSON.parse(fs.readFileSync(testDataPath, "utf8"));
  const collection = JSON.parse(fs.readFileSync(collectionPath, "utf8"));
  const aggregated = aggregateResults(
    rawReport,
    dbVerifyEntries,
    testData,
    collection
  );
  fs.writeFileSync(
    tcSummaryJsonPath,
    JSON.stringify(aggregated, null, 2) + "\n",
    "utf8"
  );

  const s = aggregated.summary;
  const ns = aggregated.newmanStats;
  console.log(
    `\n==================== FR-17 NEWMAN EXECUTION SUMMARY ====================`
  );
  console.log(
    `Newman Requests : ${ns.requestsTotal} total | ${ns.requestsWithStudentId}/${ns.requestsTotal} with X-Student-Id: 23120352 | ${ns.requestsFailed} req errors`
  );
  console.log(
    `Newman Scripts  : ${ns.prerequestScriptsTotal} prerequest | ${ns.testScriptsTotal} test`
  );
  console.log(
    `Assertions      : ${ns.assertionsPassed}/${ns.assertionsTotal} PASS (${ns.assertionsFailed} FAIL)`
  );
  console.log(
    `Overall (120)   : ${s.all.overallPassed}/${s.all.total} PASS | ${s.all.overallFailed} FAIL`
  );
  console.log(
    `  GET /coupons  : ${s.getCoupons.overallPassed}/${s.getCoupons.total} PASS | ${s.getCoupons.overallFailed} FAIL (API: ${s.getCoupons.apiPassed}/${s.getCoupons.total}, DB: ${s.getCoupons.dbPassed}/${s.getCoupons.dbChecked})`
  );
  console.log(
    `  POST /coupons : ${s.createCoupon.overallPassed}/${s.createCoupon.total} PASS | ${s.createCoupon.overallFailed} FAIL (API: ${s.createCoupon.apiPassed}/${s.createCoupon.total}, DB: ${s.createCoupon.dbPassed}/${s.createCoupon.dbChecked})`
  );
  console.log(
    `  DEL /coupons  : ${s.deleteCoupon.overallPassed}/${s.deleteCoupon.total} PASS | ${s.deleteCoupon.overallFailed} FAIL (API: ${s.deleteCoupon.apiPassed}/${s.deleteCoupon.total}, DB: ${s.deleteCoupon.dbPassed}/${s.deleteCoupon.dbChecked})`
  );
  console.log(`Per-TC Report   : ${path.relative(repoRoot, tcSummaryJsonPath)}`);
  console.log(
    `========================================================================\n`
  );

  if (strictExit && s.all.overallFailed > 0) {
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
