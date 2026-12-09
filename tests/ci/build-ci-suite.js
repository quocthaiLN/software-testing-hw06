#!/usr/bin/env node
/**
 * Builds the CI/CD Regression Postman Collection (tests/ci/EShop-CI-Regression.postman_collection.json)
 * by extracting verified API test cases directly from the FR-02, FR-09, and FR-17 Postman collections.
 *
 * Usage:
 *   node tests/ci/build-ci-suite.js [--include-failing-tc]
 */

const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "../..");
const outPath = path.join(__dirname, "EShop-CI-Regression.postman_collection.json");
const includeFailingTc = process.argv.includes("--include-failing-tc");

const fr02Col = JSON.parse(
  fs.readFileSync(
    path.join(rootDir, "tests/fr02/postman/FR02-Login-and-Account-Lockout.postman_collection.json"),
    "utf8",
  ),
);
const fr09Col = JSON.parse(
  fs.readFileSync(
    path.join(rootDir, "tests/fr09/FR09-Discount-Coupons.postman_collection.json"),
    "utf8",
  ),
);
const fr17Col = JSON.parse(
  fs.readFileSync(
    path.join(rootDir, "tests/fr17/postman/FR17-Coupon-Management.postman_collection.json"),
    "utf8",
  ),
);

function flattenItems(items, result = []) {
  for (const item of items || []) {
    if (Array.isArray(item.item)) {
      flattenItems(item.item, result);
    } else if (item.name) {
      result.push(item);
    }
  }
  return result;
}

function pickItems(collection, tcIds) {
  const all = flattenItems(collection.item);
  const picked = [];
  for (const tcId of tcIds) {
    const re = new RegExp(`^${tcId}(?:[^0-9]|$)`);
    const matches = all.filter((item) => re.test(item.name));
    if (matches.length === 0) {
      throw new Error(`Could not find test case '${tcId}' in collection '${collection.info.name}'`);
    }
    picked.push(...matches);
  }
  return picked;
}

const FR02_PASSING_TCS = [
  "FR02-TC01",
  "FR02-TC02",
  "FR02-TC03",
  "FR02-TC04",
  "FR02-TC05",
  "FR02-TC16",
  "FR02-TC18",
  "FR02-TC24",
  "FR02-TC27",
  "FR02-TC32",
];

const FR09_PASSING_TCS = [
  "FR09-AC-TC02",
  "FR09-AC-TC03",
  "FR09-AC-TC04",
  "FR09-AC-TC05",
  "FR09-AC-TC07",
  "FR09-AC-TC16",
  "FR09-CU-TC01",
  "FR09-CU-TC20",
  "FR09-CU-TC21",
  "FR09-CU-TC22",
];

const FR17_PASSING_TCS = [
  "FR17-GET-TC01",
  "FR17-GET-TC24",
  "FR17-GET-TC25",
  "FR17-POST-TC01",
  "FR17-POST-TC02",
  "FR17-POST-TC23",
  "FR17-POST-TC24",
  "FR17-DEL-TC01",
  "FR17-DEL-TC24",
  "FR17-DEL-TC25",
];

if (includeFailingTc) {
  // Real defect from BUG-FR17-01 (GitHub Issue #18): Non-admin user allowed to call GET /api/coupons (SEC-03)
  FR17_PASSING_TCS.push("FR17-GET-TC27");
}

const ciCollection = {
  info: {
    _postman_id: "hw06-ci-regression-23120352",
    name: "EShop SUT — CI/CD API Regression Suite (FR-02, FR-09, FR-17)",
    description:
      "CI/CD regression suite executed by GitHub Actions + Newman against eshop-sut submodule. Covers FR-02 (POST /api/login), FR-09 (POST /api/apply-coupon, POST /api/coupon-usage), and FR-17 (GET/POST/DELETE coupons) with X-Student-Id: 23120352.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  event: fr17Col.event,
  item: [
    {
      name: "1. FR-02 — Login and Account Lockout (10 TCs)",
      item: pickItems(fr02Col, FR02_PASSING_TCS),
    },
    {
      name: "2. FR-09 — Discount Coupons & Usage (10 TCs)",
      item: pickItems(fr09Col, FR09_PASSING_TCS),
    },
    {
      name: `3. FR-17 — Coupon Management CRUD (${FR17_PASSING_TCS.length} TCs)`,
      item: pickItems(fr17Col, FR17_PASSING_TCS),
    },
  ],
};

fs.writeFileSync(outPath, JSON.stringify(ciCollection, null, 2), "utf8");
const totalReqs = flattenItems(ciCollection.item).length;
console.log(
  `Built ${path.relative(rootDir, outPath)} with ${totalReqs} requests (includeFailingTc=${includeFailingTc}).`,
);
