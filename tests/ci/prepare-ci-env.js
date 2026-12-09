#!/usr/bin/env node
/**
 * Prepares SQLite test data and generates a merged Postman environment
 * (tests/ci/EShop-CI.postman_environment.json) for CI/CD Newman execution
 * across FR-02, FR-09, and FR-17.
 *
 * Usage:
 *   node tests/ci/prepare-ci-env.js seed
 *   node tests/ci/prepare-ci-env.js cleanup
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const rootDir = path.resolve(__dirname, "../..");
const ciDir = __dirname;
const cmd = process.argv[2] || "seed";

const fr02Db = path.join(rootDir, "tests/fr02/fr02-db-manager.js");
const fr09Db = path.join(rootDir, "tests/fr09/fr09-db-manager.js");
const fr17Db = path.join(rootDir, "tests/fr17/fr17-db-manager.js");

const tmpFr09Env = path.join(ciDir, ".tmp-fr09.env.json");
const tmpFr17Env = path.join(ciDir, ".tmp-fr17.env.json");
const outEnvPath = path.join(ciDir, "EShop-CI.postman_environment.json");

function runNode(scriptPath, args) {
  const res = spawnSync("node", [scriptPath, ...args], {
    cwd: rootDir,
    stdio: "inherit",
    env: process.env,
  });
  if (res.status !== 0) {
    process.exit(res.status || 1);
  }
}

function getEnvValue(envObj, key) {
  const found = (envObj.values || []).find((v) => v.key === key);
  return found ? found.value : "{}";
}

if (cmd === "seed") {
  console.log("[CI-ENV] Seeding FR-02, FR-09, and FR-17 isolated test data into SQLite...");
  fs.copyFileSync(path.join(rootDir, "tests/fr09/EShop-Local-FR09.postman_environment.json"), tmpFr09Env);
  fs.copyFileSync(path.join(rootDir, "tests/fr17/postman/EShop-Local.postman_environment.json"), tmpFr17Env);
  runNode(fr02Db, ["seed"]);
  runNode(fr09Db, ["seed", "--export-env", tmpFr09Env]);
  runNode(fr17Db, ["seed", "--export-env", tmpFr17Env]);

  const fr02BaseEnv = JSON.parse(
    fs.readFileSync(path.join(rootDir, "tests/fr02/postman/EShop-Local.postman_environment.json"), "utf8"),
  );
  const fr09Env = JSON.parse(fs.readFileSync(tmpFr09Env, "utf8"));
  const fr17Env = JSON.parse(fs.readFileSync(tmpFr17Env, "utf8"));

  const mergedUserIds = {
    ...JSON.parse(getEnvValue(fr09Env, "userIdsJson")),
    ...JSON.parse(getEnvValue(fr17Env, "userIdsJson")),
  };
  const mergedUserRoles = {
    ...JSON.parse(getEnvValue(fr09Env, "userRolesJson")),
    ...JSON.parse(getEnvValue(fr17Env, "userRolesJson")),
  };
  const mergedCouponIds = {
    ...JSON.parse(getEnvValue(fr09Env, "couponIdsJson")),
    ...JSON.parse(getEnvValue(fr17Env, "couponIdsJson")),
  };

  const valuesMap = new Map();
  for (const v of fr02BaseEnv.values) {
    valuesMap.set(v.key, { ...v });
  }
  const overrides = [
    { key: "baseUrl", value: process.env.ESHOP_BASE_URL || "http://localhost:3000", type: "default", enabled: true },
    { key: "studentId", value: "23120352", type: "default", enabled: true },
    { key: "signingSecret", value: "eshop-hw06-23120352-secret", type: "secret", enabled: true },
    { key: "jwtSecret", value: getEnvValue(fr17Env, "jwtSecret"), type: "secret", enabled: true },
    { key: "userIdsJson", value: JSON.stringify(mergedUserIds), type: "default", enabled: true },
    { key: "userRolesJson", value: JSON.stringify(mergedUserRoles), type: "default", enabled: true },
    { key: "couponIdsJson", value: JSON.stringify(mergedCouponIds), type: "default", enabled: true },
    { key: "requestBody", value: "", type: "default", enabled: true },
    { key: "currentAuthHeader", value: "", type: "default", enabled: true },
    { key: "lastTcId", value: "", type: "default", enabled: true },
  ];
  for (const item of overrides) {
    valuesMap.set(item.key, item);
  }

  const ciEnv = {
    id: "hw06-ci-env-23120352",
    name: "EShop CI/CD Environment (FR-02 + FR-09 + FR-17)",
    values: Array.from(valuesMap.values()),
    _postman_variable_scope: "environment",
  };

  fs.writeFileSync(outEnvPath, JSON.stringify(ciEnv, null, 2), "utf8");
  fs.rmSync(tmpFr09Env, { force: true });
  fs.rmSync(tmpFr17Env, { force: true });
  console.log(`[CI-ENV] Generated merged CI environment: ${path.relative(rootDir, outEnvPath)}`);
} else if (cmd === "cleanup") {
  console.log("[CI-ENV] Cleaning up FR-02, FR-09, and FR-17 isolated test data from SQLite...");
  runNode(fr02Db, ["cleanup"]);
  runNode(fr09Db, ["cleanup"]);
  runNode(fr17Db, ["cleanup"]);
  fs.rmSync(tmpFr09Env, { force: true });
  fs.rmSync(tmpFr17Env, { force: true });
  console.log("[CI-ENV] Cleanup completed.");
} else {
  console.error(`Unknown command '${cmd}'. Use 'seed' or 'cleanup'.`);
  process.exit(1);
}
