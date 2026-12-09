#!/usr/bin/env node
/**
 * {{FEATURE_ID}} Automated Newman Execution, HTML Report Exporter & Per-TC Aggregator (Template)
 *
 * 6-Step Pipeline:
 *  1. Warm up Newman CLI (`newman --version`).
 *  2. Seed isolated test cases directly into DB & export dynamic IDs into Postman Environment.
 *  3. Execute Postman Collection via Newman exporting BOTH raw JSON and visual HTML report
 *     (`results/{{feature}}-newman-raw.json` & `results/{{feature}}-newman-report.html`).
 *  4. Immediately verify DB post-conditions (`db-manager.js verify --json`).
 *  5. Cleanup isolated test data (`db-manager.js cleanup`, unless `--no-cleanup`).
 *  6. Aggregate Newman JSON + DB verification JSON into per-testcase JSON report
 *     (`results/{{feature}}-testcases-results.json`) and print consolidated summary.
 *
 * Prerequisites:
 *  npm install -g newman newman-reporter-htmlextra
 *
 * Usage:
 *  node run-{{feature}}-newman.js [--no-cleanup] [--strict]
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

// --- Configuration (Adapt to Target Feature) ---------------------------------
const FEATURE_SLUG = "{{feature}}"; // e.g., "fr17"
const FEATURE_TITLE = "{{FEATURE_ID}}: {{FEATURE_NAME}}";
const TC_ID_REGEX = /^([A-Z0-9]+-(?:GET|POST|PUT|PATCH|DEL)-TC\d{2,3})/;

const featureDir = __dirname;
const repoRoot = path.resolve(featureDir, "../../..");
const dbManagerPath = path.join(featureDir, `${FEATURE_SLUG}-db-manager.js`);
const testDataPath = path.join(featureDir, `${FEATURE_SLUG}-testdata.json`);
const collectionPath = path.join(featureDir, "postman/{{COLLECTION_FILENAME}}.postman_collection.json");
const environmentPath = path.join(featureDir, "postman/{{ENV_FILENAME}}.postman_environment.json");
const resultsDir = path.join(featureDir, "results");
const rawNewmanJsonPath = path.join(resultsDir, `${FEATURE_SLUG}-newman-raw.json`);
const htmlReportPath = path.join(resultsDir, `${FEATURE_SLUG}-newman-report.html`);
const tcSummaryJsonPath = path.join(resultsDir, `${FEATURE_SLUG}-testcases-results.json`);

const args = new Set(process.argv.slice(2));
const noCleanup = args.has("--no-cleanup");
const strictExit = args.has("--strict");

function runCmd(cmd, cmdArgs) {
  return spawnSync(cmd, cmdArgs, {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
  });
}

function extractTcId(requestName) {
  const match = String(requestName || "").match(TC_ID_REGEX);
  return match ? match[1] : requestName;
}

function aggregateResults(rawReport, dbVerifyEntries, testData) {
  const dbByTc = new Map(dbVerifyEntries.map((e) => [e.id || e.tcId, e]));
  const execsByTc = new Map();
  const executions = (rawReport.run && rawReport.run.executions) || [];

  for (const ex of executions) {
    const reqName = (ex.item && ex.item.name) || "UNKNOWN";
    const tcId = extractTcId(reqName);
    const assertions = (ex.assertions || []).map((a) => ({
      name: a.assertion,
      status: a.error ? "FAIL" : "PASS",
      errorMessage: a.error ? a.error.message : null,
    }));
    const step = {
      requestName: reqName,
      statusCode: ex.response ? ex.response.code : null,
      assertions,
      requestError: ex.requestError ? ex.requestError.message : null,
    };
    if (!execsByTc.has(tcId)) execsByTc.set(tcId, []);
    execsByTc.get(tcId).push(step);
  }

  const tcResults = testData.testCases.map((tc) => {
    const steps = execsByTc.get(tc.id) || [];
    const allAssertions = steps.flatMap((s) => s.assertions);
    const failedAssertions = allAssertions.filter((a) => a.status === "FAIL");
    const hasReqError = steps.some((s) => Boolean(s.requestError));

    const apiStatus =
      steps.length === 0 ? "NOT_RUN" : failedAssertions.length === 0 && !hasReqError ? "PASS" : "FAIL";
    const dbEntry = dbByTc.get(tc.id) || null;
    const dbStatus = !dbEntry ? "N/A" : dbEntry.pass ? "PASS" : "FAIL";
    const overallStatus = apiStatus === "PASS" && (dbStatus === "PASS" || dbStatus === "N/A") ? "PASS" : "FAIL";

    const failureReasons = [
      ...failedAssertions.map((a) => `[API] ${a.name}: ${a.errorMessage}`),
      ...((dbEntry && dbEntry.checks) || [])
        .filter((c) => !c.pass)
        .map((c) => `[DB] ${c.type}: expected=${JSON.stringify(c.expected)}, actual=${JSON.stringify(c.actual)}`),
    ];

    return {
      id: tc.id,
      api: tc.api,
      endpoint: tc.endpoint,
      category: tc.category,
      technique: tc.technique,
      title: tc.title,
      httpStatuses: steps.map((s) => s.statusCode),
      apiStatus,
      dbStatus,
      overallStatus,
      failureReasons,
    };
  });

  const stats = (rawReport.run && rawReport.run.stats) || {};
  return {
    generatedAt: new Date().toISOString(),
    feature: testData.feature,
    baseUrl: testData.baseUrl,
    reports: {
      rawJson: path.relative(repoRoot, rawNewmanJsonPath),
      htmlReport: path.relative(repoRoot, htmlReportPath),
    },
    newmanStats: {
      requestsTotal: stats.requests ? stats.requests.total : executions.length,
      requestsFailed: stats.requests ? stats.requests.failed : 0,
      assertionsTotal: stats.assertions ? stats.assertions.total : 0,
      assertionsFailed: stats.assertions ? stats.assertions.failed : 0,
    },
    summary: {
      total: tcResults.length,
      overallPassed: tcResults.filter((r) => r.overallStatus === "PASS").length,
      overallFailed: tcResults.filter((r) => r.overallStatus === "FAIL").length,
      apiPassed: tcResults.filter((r) => r.apiStatus === "PASS").length,
      dbChecked: tcResults.filter((r) => r.dbStatus !== "N/A").length,
      dbPassed: tcResults.filter((r) => r.dbStatus === "PASS").length,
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

  console.log("[2/6] Seeding isolated DB test cases & exporting dynamic IDs...");
  const seedRes = runCmd("node", [dbManagerPath, "seed", "--export-env", environmentPath]);
  if (seedRes.status !== 0) {
    console.error("[ERROR] DB seed failed:", seedRes.stderr || seedRes.stdout);
    process.exit(1);
  }
  process.stdout.write(seedRes.stdout);

  console.log("[3/6] Executing Postman Collection via Newman (JSON & HTMLextra .html report)...");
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
    `${FEATURE_TITLE} — Newman Report`,
    "--suppress-exit-code",
  ]);
  if (!fs.existsSync(rawNewmanJsonPath)) {
    console.error("[ERROR] Newman did not produce raw JSON report:", newmanRes.stderr || newmanRes.stdout);
    process.exit(1);
  }
  if (!fs.existsSync(htmlReportPath)) {
    console.warn("[WARN] Newman HTML report was not generated. Install `newman-reporter-htmlextra`.");
  } else {
    console.log(`      Newman HTML report saved: ${path.relative(repoRoot, htmlReportPath)}`);
  }

  console.log("[4/6] Verifying DB post-conditions...");
  const verifyRes = runCmd("node", [dbManagerPath, "verify", "--json"]);
  let dbVerifyEntries = [];
  try {
    const parsed = JSON.parse(verifyRes.stdout || "{}");
    dbVerifyEntries = parsed.results || [];
    console.log(`      DB verify: ${parsed.passed}/${parsed.totalChecked} PASS (${parsed.failed} FAIL)`);
  } catch (err) {
    console.warn("[WARN] Could not parse DB verify JSON:", err.message);
  }

  if (!noCleanup) {
    console.log("[5/6] Cleaning up isolated DB test data...");
    const cleanRes = runCmd("node", [dbManagerPath, "cleanup"]);
    if (cleanRes.stdout) process.stdout.write(cleanRes.stdout);
  } else {
    console.log("[5/6] Skipping cleanup (--no-cleanup).");
  }

  console.log("[6/6] Aggregating per-TC JSON report...");
  const rawReport = JSON.parse(fs.readFileSync(rawNewmanJsonPath, "utf8"));
  const testData = JSON.parse(fs.readFileSync(testDataPath, "utf8"));
  const aggregated = aggregateResults(rawReport, dbVerifyEntries, testData);
  fs.writeFileSync(tcSummaryJsonPath, JSON.stringify(aggregated, null, 2) + "\n", "utf8");

  const s = aggregated.summary;
  console.log(`\n=== ${FEATURE_TITLE} SUMMARY ===`);
  console.log(`Overall : ${s.overallPassed}/${s.total} PASS | ${s.overallFailed} FAIL`);
  console.log(`HTML    : ${path.relative(repoRoot, htmlReportPath)}`);
  console.log(`JSON    : ${path.relative(repoRoot, tcSummaryJsonPath)}\n`);

  if (strictExit && s.overallFailed > 0) process.exit(1);
}

if (require.main === module) {
  main();
}
