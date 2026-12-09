#!/usr/bin/env node
/**
 * FR-02 Automated Newman Execution & Per-Testcase JSON Aggregator
 *
 * Workflow:
 *  1. Warm up Newman CLI (`npx --yes newman --version`) so lock timers are not delayed.
 *  2. Seed 32 isolated FR-02 test users directly into SQLite (`fr02-db-manager.js seed`).
 *  3. Execute Postman Collection via Newman on http://localhost:3000 and export raw JSON
 *     (`results/fr02-newman-raw.json`).
 *  4. Immediately verify DB post-conditions (`fr02-db-manager.js verify`) while 25s lock
 *     timers are still active.
 *  5. Cleanup isolated test users (`fr02-db-manager.js cleanup`, unless `--no-cleanup`).
 *  6. Aggregate Newman JSON + DB verification JSON into per-testcase JSON report
 *     (`results/fr02-testcases-results.json`) for all 40 test cases (FR02-TC01..FR02-TC40)
 *     and print a consolidated summary table to stdout.
 *
 * Usage:
 *  node submission/tests/fr02/run-fr02-newman.js [--no-cleanup] [--strict]
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const fr02Dir = __dirname;
const repoRoot = path.resolve(fr02Dir, "../../..");
const dbManagerPath = path.join(fr02Dir, "fr02-db-manager.js");
const testDataPath = path.join(fr02Dir, "fr02-testdata.json");
const collectionPath = path.join(
  fr02Dir,
  "postman/FR02-Login-and-Account-Lockout.postman_collection.json",
);
const environmentPath = path.join(
  fr02Dir,
  "postman/EShop-Local.postman_environment.json",
);
const resultsDir = path.join(fr02Dir, "results");
const rawNewmanJsonPath = path.join(resultsDir, "fr02-newman-raw.json");
const htmlReportPath = path.join(resultsDir, "fr02-newman-report.html");
const tcSummaryJsonPath = path.join(resultsDir, "fr02-testcases-results.json");

const args = new Set(process.argv.slice(2));
const noCleanup = args.has("--no-cleanup");
const strictExit = args.has("--strict");

function runCmd(cmd, cmdArgs, options = {}) {
  return spawnSync(cmd, cmdArgs, {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 25 * 1024 * 1024,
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
  const match = String(requestName || "").match(/^(FR02-TC\d+)/);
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
  const testDataMap = new Map(testData.testCases.map((tc) => [tc.id, tc]));

  // Group DB verify entries by tcId (supports multi-user TCs like FR02-TC37)
  const dbByTc = new Map();
  for (const entry of dbVerifyEntries) {
    if (!dbByTc.has(entry.tcId)) {
      dbByTc.set(entry.tcId, []);
    }
    dbByTc.get(entry.tcId).push(entry);
  }

  // Group Newman executions by tcId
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
      error: a.error ? a.error.message || String(a.error) : null,
    }));

    const itemKey = (ex.item && ex.item.id) || reqName;
    const step = {
      itemKey,
      name: reqName,
      folder: folderMap.get(reqName) || "Root",
      method: (ex.request && ex.request.method) || "",
      url: formatUrl(ex.request && ex.request.url),
      statusCode: ex.response ? ex.response.code : null,
      responseTimeMs: ex.response ? ex.response.responseTime : null,
      studentIdHeader,
      assertionsTotal: assertions.length,
      assertionsPassed: assertions.filter((a) => a.status === "PASS").length,
      assertionsFailed: assertions.filter((a) => a.status === "FAIL").length,
      assertions,
    };

    if (!execsByTc.has(tcId)) {
      execsByTc.set(tcId, []);
    }
    execsByTc.get(tcId).push(step);
  }

  // Build ordered 40-TC list following fr02-testdata.json
  const testCases = testData.testCases.map((meta) => {
    const rawSteps = execsByTc.get(meta.id) || [];
    // Newman attaches parent item assertions to pm.sendRequest sub-executions
    // sharing the same itemKey; count each itemKey's assertions only once.
    const seenItemKeys = new Set();
    const steps = rawSteps.map((st) => {
      const isDuplicateSubExec = seenItemKeys.has(st.itemKey);
      seenItemKeys.add(st.itemKey);
      const { itemKey, ...rest } = st;
      if (isDuplicateSubExec) {
        return {
          ...rest,
          isSubRequest: true,
          assertionsTotal: 0,
          assertionsPassed: 0,
          assertionsFailed: 0,
          assertions: [],
        };
      }
      return rest;
    });

    const totalAssertions = steps.reduce((s, st) => s + st.assertionsTotal, 0);
    const passedAssertions = steps.reduce((s, st) => s + st.assertionsPassed, 0);
    const failedAssertions = steps.reduce((s, st) => s + st.assertionsFailed, 0);

    const apiStatus =
      steps.length > 0 && failedAssertions === 0 ? "PASS" : "FAIL";

    const dbEntries = dbByTc.get(meta.id) || [];
    const allDbChecks = dbEntries.flatMap((e) =>
      (e.checks || []).map((c) => ({
        email: e.email,
        field: c.field,
        expected: c.expected,
        actual: c.actual,
        pass: c.pass,
      })),
    );

    let dbStatus = "N/A";
    if (allDbChecks.length > 0) {
      dbStatus = allDbChecks.every((c) => c.pass) ? "PASS" : "FAIL";
    }

    const overallStatus =
      apiStatus === "PASS" && (dbStatus === "PASS" || dbStatus === "N/A")
        ? "PASS"
        : "FAIL";

    const failureReasons = [];
    for (const st of steps) {
      for (const a of st.assertions) {
        if (a.status === "FAIL") {
          failureReasons.push(`[API] ${a.name}: ${a.error}`);
        }
      }
    }
    for (const c of allDbChecks) {
      if (!c.pass) {
        failureReasons.push(
          `[DB] ${c.field} (${c.email}): expected ${JSON.stringify(c.expected)}, got ${JSON.stringify(c.actual)}`,
        );
      }
    }

    return {
      tcId: meta.id,
      folder: steps[0] ? steps[0].folder : "Unknown",
      title: meta.title,
      technique: meta.technique,
      httpStatuses: steps.map((st) => st.statusCode),
      assertions: {
        total: totalAssertions,
        passed: passedAssertions,
        failed: failedAssertions,
      },
      apiStatus,
      dbStatus,
      overallStatus,
      failureReasons,
      steps,
      dbChecks: allDbChecks,
    };
  });

  const stats = (rawReport.run && rawReport.run.stats) || {};
  const apiPassed = testCases.filter((t) => t.apiStatus === "PASS").length;
  const apiFailed = testCases.filter((t) => t.apiStatus === "FAIL").length;
  const dbChecked = testCases.filter((t) => t.dbStatus !== "N/A").length;
  const dbPassed = testCases.filter((t) => t.dbStatus === "PASS").length;
  const dbFailed = testCases.filter((t) => t.dbStatus === "FAIL").length;
  const overallPassed = testCases.filter((t) => t.overallStatus === "PASS").length;
  const overallFailed = testCases.filter((t) => t.overallStatus === "FAIL").length;

  return {
    meta: {
      feature: "FR-02: Login and account lockout",
      collectionName: (collection.info && collection.info.name) || "",
      environmentName: "EShop Local - FR-02",
      baseUrl: "http://localhost:3000",
      studentId: "23120352",
      executedAt: new Date().toISOString(),
      rawNewmanReport: path.relative(repoRoot, rawNewmanJsonPath),
    },
    summary: {
      requestsTotal: executions.length,
      requestsWithStudentIdHeader: requestsWithStudentId,
      prerequestScriptsExecuted: (stats.prerequestScripts && stats.prerequestScripts.total) || 0,
      prerequestScriptsFailed: (stats.prerequestScripts && stats.prerequestScripts.failed) || 0,
      testScriptsExecuted: (stats.testScripts && stats.testScripts.total) || 0,
      testScriptsFailed: (stats.testScripts && stats.testScripts.failed) || 0,
      assertionsTotal: (stats.assertions && stats.assertions.total) || 0,
      assertionsPassed:
        ((stats.assertions && stats.assertions.total) || 0) -
        ((stats.assertions && stats.assertions.failed) || 0),
      assertionsFailed: (stats.assertions && stats.assertions.failed) || 0,
      testCasesTotal: testCases.length,
      apiLayer: { passed: apiPassed, failed: apiFailed },
      dbLayer: { checked: dbChecked, passed: dbPassed, failed: dbFailed },
      overall: { passed: overallPassed, failed: overallFailed },
    },
    testCases,
  };
}

function printConsoleTable(report) {
  const s = report.summary;
  console.log("\n========================================================================");
  console.log("  FR-02 NEWMAN EXECUTION SUMMARY (PER-TESTCASE AGGREGATED FROM JSON)");
  console.log("========================================================================");
  console.log(`Executed At   : ${report.meta.executedAt}`);
  console.log(`Target SUT    : ${report.meta.baseUrl}`);
  console.log(`X-Student-Id  : ${s.requestsWithStudentIdHeader}/${s.requestsTotal} requests verified (23120352)`);
  console.log(`Assertions    : ${s.assertionsPassed}/${s.assertionsTotal} PASS (${s.assertionsFailed} FAIL)`);
  console.log(`API Layer TCs : ${s.apiLayer.passed}/${s.testCasesTotal} PASS (${s.apiLayer.failed} FAIL)`);
  console.log(`DB Layer TCs  : ${s.dbLayer.passed}/${s.dbLayer.checked} PASS (${s.dbLayer.failed} FAIL)`);
  console.log(`Overall TCs   : ${s.overall.passed}/${s.testCasesTotal} PASS (${s.overall.failed} FAIL)`);
  console.log("------------------------------------------------------------------------");
  console.log(
    "TC ID      | HTTP        | Assert | API  | DB   | OVERALL | Note",
  );
  console.log(
    "-----------|-------------|--------|------|------|---------|-------------",
  );
  for (const tc of report.testCases) {
    const httpStr = tc.httpStatuses.join(",").padEnd(11);
    const assertStr = `${tc.assertions.passed}/${tc.assertions.total}`.padEnd(6);
    const apiStr = tc.apiStatus.padEnd(4);
    const dbStr = tc.dbStatus.padEnd(4);
    const ovStr = tc.overallStatus.padEnd(7);
    const note =
      tc.failureReasons.length > 0 ? tc.failureReasons[0].slice(0, 68) : "OK";
    console.log(
      `${tc.tcId.padEnd(10)} | ${httpStr} | ${assertStr} | ${apiStr} | ${dbStr} | ${ovStr} | ${note}`,
    );
  }
  console.log("========================================================================");
  console.log(`Raw Newman JSON : ${path.relative(repoRoot, rawNewmanJsonPath)}`);
  console.log(`TC Summary JSON : ${path.relative(repoRoot, tcSummaryJsonPath)}`);
}

function main() {
  fs.mkdirSync(resultsDir, { recursive: true });

  console.log("[1/5] Checking Newman CLI availability...");
  const ver = runCmd("newman", ["--version"]);
  if (ver.status !== 0) {
    console.error("[ERROR] Newman CLI unavailable:", ver.stderr || ver.stdout);
    process.exit(1);
  }
  console.log(`      Newman version: ${ver.stdout.trim()}`);

  console.log("[2/5] Seeding 32 isolated FR-02 test users into SQLite...");
  const seed = runCmd("node", [dbManagerPath, "seed"], { stdio: "inherit" });
  if (seed.status !== 0) {
    console.error("[ERROR] DB seed failed.");
    process.exit(1);
  }

  console.log("[3/5] Running Newman collection with CLI, JSON & HTMLextra reporters...");
  const newman = runCmd(
    "newman",
    [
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
      "FR-02: Login and Account Lockout — Newman Report (23120352)",
      "--color",
      "off",
    ],
    { stdio: "inherit" },
  );

  if (!fs.existsSync(rawNewmanJsonPath)) {
    console.error("[ERROR] Newman did not produce raw JSON report:", rawNewmanJsonPath);
    process.exit(1);
  }

  console.log("[4/5] Verifying DB post-conditions immediately after Newman...");
  const verify = runCmd("node", [dbManagerPath, "verify"]);
  if (verify.status !== 0) {
    console.error("[ERROR] DB verify failed:", verify.stderr);
    process.exit(1);
  }
  const dbVerifyEntries = JSON.parse(verify.stdout);

  if (!noCleanup) {
    console.log("[5/5] Cleaning up isolated FR-02 test users from SQLite...");
    runCmd("node", [dbManagerPath, "cleanup"], { stdio: "inherit" });
  } else {
    console.log("[5/5] Skipping DB cleanup (--no-cleanup specified).");
  }

  const rawReport = JSON.parse(fs.readFileSync(rawNewmanJsonPath, "utf8"));
  const testData = JSON.parse(fs.readFileSync(testDataPath, "utf8"));
  const collection = JSON.parse(fs.readFileSync(collectionPath, "utf8"));

  const aggregated = aggregateResults(rawReport, dbVerifyEntries, testData, collection);
  fs.writeFileSync(tcSummaryJsonPath, JSON.stringify(aggregated, null, 2), "utf8");

  printConsoleTable(aggregated);

  if (strictExit && (newman.status !== 0 || aggregated.summary.overall.failed > 0)) {
    process.exit(1);
  }
}

main();
