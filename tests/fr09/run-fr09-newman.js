#!/usr/bin/env node
/**
 * FR-09 Automated Newman Execution & Per-Testcase JSON Aggregator
 *
 * Workflow:
 *  1. Warm up Newman CLI (`npx --yes newman --version`).
 *  2. Seed 80 isolated FR-09 test cases directly into SQLite and export dynamic IDs
 *     into EShop-Local-FR09.postman_environment.json (`fr09-db-manager.js seed --export-env`).
 *  3. Execute Postman Collection via Newman on http://localhost:3000 and export raw JSON
 *     (`results/fr09-newman-raw.json`).
 *  4. Immediately verify DB post-conditions (`fr09-db-manager.js verify --json`).
 *  5. Cleanup isolated test data (`fr09-db-manager.js cleanup`, unless `--no-cleanup`).
 *  6. Aggregate Newman JSON + DB verification JSON into per-testcase JSON report
 *     (`results/fr09-testcases-results.json`) for all 80 test cases (40 apply-coupon + 40 coupon-usage)
 *     and print a consolidated summary table to stdout.
 *
 * Usage:
 *  node submission/tests/fr09/run-fr09-newman.js [--no-cleanup] [--strict]
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const fr09Dir = __dirname;
const repoRoot = path.resolve(fr09Dir, "../../..");
const dbManagerPath = path.join(fr09Dir, "fr09-db-manager.js");
const testDataPath = path.join(fr09Dir, "fr09-testdata.json");
const collectionPath = path.join(fr09Dir, "FR09-Discount-Coupons.postman_collection.json");
const environmentPath = path.join(fr09Dir, "EShop-Local-FR09.postman_environment.json");
const resultsDir = path.join(fr09Dir, "results");
const rawNewmanJsonPath = path.join(resultsDir, "fr09-newman-raw.json");
const htmlReportPath = path.join(resultsDir, "fr09-newman-report.html");
const tcSummaryJsonPath = path.join(resultsDir, "fr09-testcases-results.json");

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
  const match = String(requestName || "").match(/^(FR09-(?:AC|CU)-TC\d+)/);
  return match ? match[1] : requestName;
}

function extractHeader(headers, name) {
  const target = name.toLowerCase();
  const found = (headers || []).find(
    (h) => h && typeof h.key === "string" && h.key.toLowerCase() === target,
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
    dbByTc.set(entry.tcId, entry);
  }

  const execsByTc = new Map();
  const executions = (rawReport.run && rawReport.run.executions) || [];
  let requestsWithStudentId = 0;

  for (const ex of executions) {
    const reqName = (ex.item && ex.item.name) || "UNKNOWN";
    const tcId = extractTcId(reqName);
    const studentIdHeader = extractHeader(ex.request && ex.request.header, "X-Student-Id");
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
      method: (ex.request && ex.request.method) || "POST",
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

    // Deduplicate pm.sendRequest assertions (e.g., FR09-CU-TC36 concurrency)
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
    const apiAssertionsPassed = uniqueAssertions.filter((a) => a.status === "PASS").length;
    const apiAssertionsFailed = uniqueAssertions.filter((a) => a.status === "FAIL").length;
    const hasReqError = steps.some((s) => Boolean(s.requestError));
    const apiStatus =
      steps.length === 0 ? "NOT_RUN" : apiAssertionsFailed === 0 && !hasReqError ? "PASS" : "FAIL";

    const dbEntry = dbByTc.get(tc.id) || null;
    const dbStatus = !dbEntry ? "N/A" : dbEntry.passed ? "PASS" : "FAIL";
    const dbChecks = dbEntry ? dbEntry.checks : [];

    const overallStatus =
      apiStatus === "PASS" && (dbStatus === "PASS" || dbStatus === "N/A") ? "PASS" : "FAIL";

    const failureReasons = [];
    for (const a of uniqueAssertions) {
      if (a.status === "FAIL") {
        failureReasons.push(`[API] ${a.name}: ${a.errorMessage}`);
      }
    }
    for (const c of dbChecks) {
      if (!c.pass) {
        failureReasons.push(`[DB] ${c.check}: expected=${c.expected}, actual=${c.actual}`);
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

  const acList = tcResults.filter((r) => r.api === "apply-coupon");
  const cuList = tcResults.filter((r) => r.api === "coupon-usage");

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
      prerequestScriptsTotal: stats.prerequestScripts ? stats.prerequestScripts.total : 0,
      testScriptsTotal: stats.testScripts ? stats.testScripts.total : 0,
      assertionsTotal: stats.assertions ? stats.assertions.total : 0,
      assertionsFailed: stats.assertions ? stats.assertions.failed : 0,
      assertionsPassed:
        (stats.assertions ? stats.assertions.total : 0) -
        (stats.assertions ? stats.assertions.failed : 0),
    },
    summary: {
      all: summarize(tcResults),
      applyCoupon: summarize(acList),
      couponUsage: summarize(cuList),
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

  console.log("[2/6] Seeding FR-09 isolated test data & exporting dynamic IDs to Environment...");
  const seed = runCmd("node", [dbManagerPath, "seed", "--export-env", environmentPath]);
  if (seed.status !== 0) {
    console.error("[ERROR] DB seed failed:", seed.stderr || seed.stdout);
    process.exit(1);
  }
  process.stdout.write(seed.stdout);

  console.log("[3/6] Executing FR-09 Postman Collection via Newman (CLI, JSON & HTMLextra)...");
  const newman = runCmd("newman", [
    "run",
    collectionPath,
    "-e",
    environmentPath,
    "--reporters",
    "cli,json,htmlextra",
    "--reporter-json-export",
    rawNewmanJsonPath,
    "--reporter-htmlextra-export",
    htmlReportPath,
    "--reporter-htmlextra-title",
    "FR-09: Discount Coupons — Newman Report (23120352)",
    "--color",
    "off",
  ]);
  if (!fs.existsSync(rawNewmanJsonPath)) {
    console.error("[ERROR] Newman did not produce raw JSON report.");
    console.error(newman.stdout);
    console.error(newman.stderr);
    process.exit(1);
  }
  console.log(`      Raw Newman JSON saved: ${path.relative(repoRoot, rawNewmanJsonPath)}`);
  console.log(`      Newman HTML saved:     ${path.relative(repoRoot, htmlReportPath)}`);

  console.log("[4/6] Verifying SQLite DB post-conditions...");
  const verify = runCmd("node", [dbManagerPath, "verify", "--json"]);
  if (verify.status !== 0) {
    console.error("[ERROR] DB verify failed:", verify.stderr || verify.stdout);
    process.exit(1);
  }
  const dbVerifyEntries = JSON.parse(verify.stdout);

  if (!noCleanup) {
    console.log("[5/6] Cleaning up isolated FR-09 test data...");
    const cleanup = runCmd("node", [dbManagerPath, "cleanup"]);
    process.stdout.write(cleanup.stdout);
  } else {
    console.log("[5/6] Skipping cleanup (--no-cleanup).");
  }

  console.log("[6/6] Aggregating per-testcase JSON results (80 TCs)...");
  const rawReport = JSON.parse(fs.readFileSync(rawNewmanJsonPath, "utf8"));
  const testData = JSON.parse(fs.readFileSync(testDataPath, "utf8"));
  const collection = JSON.parse(fs.readFileSync(collectionPath, "utf8"));
  const aggregated = aggregateResults(rawReport, dbVerifyEntries, testData, collection);

  fs.writeFileSync(tcSummaryJsonPath, JSON.stringify(aggregated, null, 2) + "\n", "utf8");
  console.log(`      Per-TC JSON saved:     ${path.relative(repoRoot, tcSummaryJsonPath)}\n`);

  const ns = aggregated.newmanStats;
  const sAll = aggregated.summary.all;
  const sAc = aggregated.summary.applyCoupon;
  const sCu = aggregated.summary.couponUsage;

  console.log("================ FR-09 EXECUTION SUMMARY ================");
  console.log(`Newman Requests:       ${ns.requestsTotal} (X-Student-Id=23120352: ${ns.requestsWithStudentId}/${ns.requestsTotal})`);
  console.log(`Pre-request / Tests:   ${ns.prerequestScriptsTotal} pre-request / ${ns.testScriptsTotal} test scripts`);
  console.log(`Newman Assertions:     ${ns.assertionsPassed}/${ns.assertionsTotal} PASS (${ns.assertionsFailed} FAIL)`);
  console.log(`All 80 TCs:            API ${sAll.apiPassed}/${sAll.total} PASS | DB ${sAll.dbPassed}/${sAll.dbChecked} PASS | Overall ${sAll.overallPassed}/${sAll.total} PASS (${sAll.overallFailed} FAIL)`);
  console.log(`  - apply-coupon (40): API ${sAc.apiPassed}/${sAc.total} PASS | DB ${sAc.dbPassed}/${sAc.dbChecked} PASS | Overall ${sAc.overallPassed}/${sAc.total} PASS (${sAc.overallFailed} FAIL)`);
  console.log(`  - coupon-usage (40): API ${sCu.apiPassed}/${sCu.total} PASS | DB ${sCu.dbPassed}/${sCu.dbChecked} PASS | Overall ${sCu.overallPassed}/${sCu.total} PASS (${sCu.overallFailed} FAIL)`);
  console.log("=========================================================");

  if (strictExit && sAll.overallFailed > 0) {
    process.exit(1);
  }
}

main();
