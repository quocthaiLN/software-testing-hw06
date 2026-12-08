#!/usr/bin/env node
/**
 * Generate Postman Collection (FR-09: Discount coupons) and Environment (EShop Local - FR-09)
 * directly from submission/tests/fr09/fr09-testdata.json.
 *
 * Output:
 *  - submission/tests/fr09/FR09-Discount-Coupons.postman_collection.json
 *  - submission/tests/fr09/EShop-Local-FR09.postman_environment.json
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const fr09Dir = __dirname;
const testDataPath = path.join(fr09Dir, "fr09-testdata.json");
const collectionOutPath = path.join(fr09Dir, "FR09-Discount-Coupons.postman_collection.json");
const environmentOutPath = path.join(fr09Dir, "EShop-Local-FR09.postman_environment.json");

const testData = JSON.parse(fs.readFileSync(testDataPath, "utf8"));

function stableUuid(seed) {
  const hash = crypto.createHash("sha256").update(seed).digest("hex");
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    "4" + hash.slice(13, 16),
    "8" + hash.slice(17, 20),
    hash.slice(20, 32),
  ].join("-");
}

function buildPreRequestScript(itemSpec) {
  const { tcId, endpointPath, auth, requestObj, rawBody, customHeaders } = itemSpec;
  const lines = [
    `// Pre-request Script for ${tcId}`,
    `const studentId = pm.environment.get("studentId") || "23120352";`,
    `const signingSecret = pm.environment.get("signingSecret") || "hw06-fr09-hmac-secret-23120352";`,
    `const jwtSecret = pm.environment.get("jwtSecret") || "super_secret_key_that_should_not_be_here";`,
    `const userIds = JSON.parse(pm.environment.get("userIdsJson") || "{}");`,
    `const userRoles = JSON.parse(pm.environment.get("userRolesJson") || "{}");`,
    `const couponIds = JSON.parse(pm.environment.get("couponIdsJson") || "{}");`,
    ``,
    `function b64url(wordArray) {`,
    `  return CryptoJS.enc.Base64.stringify(wordArray).replace(/=+$/, "").replace(/\\+/g, "-").replace(/\\//g, "_");`,
    `}`,
    `function signHs256Jwt(payloadObj, secret) {`,
    `  const h = b64url(CryptoJS.enc.Utf8.parse(JSON.stringify({ alg: "HS256", typ: "JWT" })));`,
    `  const p = b64url(CryptoJS.enc.Utf8.parse(JSON.stringify(payloadObj)));`,
    `  const s = b64url(CryptoJS.HmacSHA256(h + "." + p, secret));`,
    `  return h + "." + p + "." + s;`,
    `}`,
    `function makeAlgNoneJwt(payloadObj) {`,
    `  const h = b64url(CryptoJS.enc.Utf8.parse(JSON.stringify({ alg: "none", typ: "JWT" })));`,
    `  const p = b64url(CryptoJS.enc.Utf8.parse(JSON.stringify(payloadObj)));`,
    `  return h + "." + p + ".";`,
    `}`,
    `function resolvePlaceholders(val) {`,
    `  if (typeof val === "string") {`,
    `    if (val.startsWith("$USER_ID:")) {`,
    `      const email = val.slice("$USER_ID:".length);`,
    `      return userIds[email] !== undefined ? userIds[email] : -1;`,
    `    }`,
    `    if (val.startsWith("$COUPON_ID:")) {`,
    `      const code = val.slice("$COUPON_ID:".length);`,
    `      return couponIds[code] !== undefined ? couponIds[code] : -1;`,
    `    }`,
    `    return val;`,
    `  }`,
    `  if (Array.isArray(val)) return val.map(resolvePlaceholders);`,
    `  if (val && typeof val === "object") {`,
    `    const out = {};`,
    `    Object.keys(val).forEach((k) => { out[k] = resolvePlaceholders(val[k]); });`,
    `    return out;`,
    `  }`,
    `  return val;`,
    `}`,
    ``,
    `// 1. Resolve dynamic DB IDs and prepare payload`,
  ];

  if (typeof rawBody === "string") {
    lines.push(
      `let bodyStr = ${JSON.stringify(rawBody)};`,
      `bodyStr = bodyStr.replace(/"\\$COUPON_ID:([^"]+)"/g, (_, c) => String(couponIds[c] !== undefined ? couponIds[c] : -1));`,
      `bodyStr = bodyStr.replace(/"\\$USER_ID:([^"]+)"/g, (_, e) => String(userIds[e] !== undefined ? userIds[e] : -1));`,
      `pm.variables.set("requestBody", bodyStr);`,
    );
  } else {
    lines.push(
      `const rawPayload = ${JSON.stringify(requestObj || {})};`,
      `const resolvedPayload = resolvePlaceholders(rawPayload);`,
      `const bodyStr = JSON.stringify(resolvedPayload);`,
      `pm.variables.set("requestBody", bodyStr);`,
    );
  }

  lines.push(``, `// 2. Build Authorization header according to auth.mode`);
  const authCfg = auth || { mode: "none" };
  lines.push(`const authCfg = ${JSON.stringify(authCfg)};`);
  lines.push(
    `const nowSec = Math.floor(Date.now() / 1000);`,
    `let authHeaderValue = null;`,
    `if (authCfg.mode === "valid_user") {`,
    `  const uid = userIds[authCfg.userEmail] || 1;`,
    `  const role = userRoles[authCfg.userEmail] || "user";`,
    `  const token = signHs256Jwt({ id: uid, email: authCfg.userEmail, role, iat: nowSec, exp: nowSec + 3600 }, jwtSecret);`,
    `  authHeaderValue = "Bearer " + token;`,
    `} else if (authCfg.mode === "expired_jwt") {`,
    `  const uid = userIds[authCfg.userEmail] || 1;`,
    `  const role = userRoles[authCfg.userEmail] || "user";`,
    `  const token = signHs256Jwt({ id: uid, email: authCfg.userEmail, role, iat: nowSec - 7200, exp: nowSec - 3600 }, jwtSecret);`,
    `  authHeaderValue = "Bearer " + token;`,
    `} else if (authCfg.mode === "invalid_signature") {`,
    `  const uid = userIds[authCfg.userEmail] || 1;`,
    `  const role = userRoles[authCfg.userEmail] || "user";`,
    `  const token = signHs256Jwt({ id: uid, email: authCfg.userEmail, role, iat: nowSec, exp: nowSec + 3600 }, "wrong_invalid_secret_key");`,
    `  authHeaderValue = "Bearer " + token;`,
    `} else if (authCfg.mode === "alg_none") {`,
    `  const uid = userIds[authCfg.userEmail] || 1;`,
    `  const role = userRoles[authCfg.userEmail] || "user";`,
    `  const token = makeAlgNoneJwt({ id: uid, email: authCfg.userEmail, role, iat: nowSec, exp: nowSec + 3600 });`,
    `  authHeaderValue = "Bearer " + token;`,
    `} else if (authCfg.mode === "orphaned_jwt") {`,
    `  const token = signHs256Jwt({ id: authCfg.orphanUserId || 999999, email: authCfg.orphanEmail || "deleted@fr09test.local", role: "user", iat: nowSec, exp: nowSec + 3600 }, jwtSecret);`,
    `  authHeaderValue = "Bearer " + token;`,
    `} else if (authCfg.mode === "malformed_bearer") {`,
    `  authHeaderValue = "Bearer ";`,
    `}`,
    `if (authHeaderValue !== null) {`,
    `  pm.request.headers.upsert({ key: "Authorization", value: authHeaderValue });`,
    `  pm.variables.set("currentAuthHeader", authHeaderValue);`,
    `} else {`,
    `  pm.request.headers.remove("Authorization");`,
    `  pm.variables.set("currentAuthHeader", "");`,
    `}`,
  );

  lines.push(
    ``,
    `// 3. Attach mandatory X-Student-Id & HMAC-SHA256 request signature`,
    `const reqTs = new Date().toISOString();`,
    `const reqId = "${tcId}-" + Date.now() + "-" + Math.floor(Math.random() * 100000);`,
    `const sigInput = ["POST", "${endpointPath}", reqTs, reqId, bodyStr].join("|");`,
    `const signature = CryptoJS.HmacSHA256(sigInput, signingSecret).toString(CryptoJS.enc.Hex);`,
    `pm.request.headers.upsert({ key: "X-Student-Id", value: studentId });`,
    `pm.request.headers.upsert({ key: "X-Request-Id", value: reqId });`,
    `pm.request.headers.upsert({ key: "X-Request-Timestamp", value: reqTs });`,
    `pm.request.headers.upsert({ key: "X-Request-Signature", value: signature });`,
    `pm.variables.set("lastTcId", "${tcId}");`,
  );

  const contentType =
    (customHeaders && (customHeaders["Content-Type"] || customHeaders["content-type"])) ||
    "application/json";
  lines.push(`pm.request.headers.upsert({ key: "Content-Type", value: ${JSON.stringify(contentType)} });`);

  return lines;
}

function buildTestsScript(itemSpec) {
  const { tcId, api, expected, concurrency, endpointPath } = itemSpec;
  const exp = expected || {};
  const lines = [
    `// Post-response (Tests) Script for ${tcId}`,
    `const Ajv = require("ajv");`,
    `const ajv = new Ajv({ allErrors: true });`,
    `const schemas = {`,
    `  applyCouponSuccess200: {`,
    `    type: "object",`,
    `    required: ["discount_amount", "final_amount"],`,
    `    properties: {`,
    `      success: { type: "boolean" },`,
    `      coupon_id: { type: "integer", minimum: 1 },`,
    `      discount_amount: { type: "number", minimum: 0 },`,
    `      final_amount: { type: "number", minimum: 0 },`,
    `      message: { type: "string", minLength: 1 }`,
    `    },`,
    `    additionalProperties: false`,
    `  },`,
    `  couponUsageSuccess200: {`,
    `    type: "object",`,
    `    required: ["message"],`,
    `    properties: {`,
    `      message: { type: "string", minLength: 1 }`,
    `    },`,
    `    additionalProperties: false`,
    `  },`,
    `  apiError: {`,
    `    type: "object",`,
    `    required: ["error"],`,
    `    properties: {`,
    `      error: { type: "string", minLength: 1 }`,
    `    },`,
    `    additionalProperties: false`,
    `  }`,
    `};`,
    ``,
    `const rawText = pm.response.text() || "";`,
    `const respContentType = pm.response.headers.get("Content-Type") || "";`,
    `let jsonData = null;`,
    `try { jsonData = pm.response.json(); } catch (e) { jsonData = null; }`,
    ``,
  ];

  // Special handling for concurrency race condition TC (FR09-CU-TC36)
  if (concurrency && concurrency > 1) {
    const extraCount = concurrency - 1;
    const blockedStatuses = exp.expectedBlockedStatus || [400, 409];
    const expectedSuccessCount = exp.expectedSuccessCount || 1;
    lines.push(
      `// Concurrency test: fire ${extraCount} additional parallel requests alongside main request (total=${concurrency})`,
      `const baseUrl = pm.environment.get("baseUrl") || "http://localhost:3000";`,
      `const studentId = pm.environment.get("studentId") || "23120352";`,
      `const authHeader = pm.variables.get("currentAuthHeader") || "";`,
      `const reqBody = pm.variables.get("requestBody") || "{}";`,
      `const statuses = [pm.response.code];`,
      `let completed = 0;`,
      `const extraTotal = ${extraCount};`,
      `for (let i = 0; i < extraTotal; i++) {`,
      `  pm.sendRequest({`,
      `    url: baseUrl + "${endpointPath}",`,
      `    method: "POST",`,
      `    header: {`,
      `      "Content-Type": "application/json",`,
      `      "Authorization": authHeader,`,
      `      "X-Student-Id": studentId,`,
      `      "X-Request-Id": "${tcId}-parallel-" + (i + 1) + "-" + Date.now()`,
      `    },`,
      `    body: { mode: "raw", raw: reqBody }`,
      `  }, function (err, res) {`,
      `    statuses.push(err ? 0 : res.code);`,
      `    completed++;`,
      `    if (completed === extraTotal) {`,
      `      pm.test("[${tcId}] Exactly ${expectedSuccessCount} of ${concurrency} concurrent requests succeeds (200 OK)", function () {`,
      `        const okCount = statuses.filter((s) => s === 200).length;`,
      `        pm.expect(okCount, "Statuses: " + JSON.stringify(statuses)).to.eql(${expectedSuccessCount});`,
      `      });`,
      `      pm.test("[${tcId}] Remaining ${extraCount} concurrent requests are blocked (${blockedStatuses.join("/")})", function () {`,
      `        const blockedCount = statuses.filter((s) => ${JSON.stringify(blockedStatuses)}.includes(s)).length;`,
      `        pm.expect(blockedCount, "Statuses: " + JSON.stringify(statuses)).to.eql(${extraCount});`,
      `      });`,
      `    }`,
      `  });`,
      `}`,
    );
    return lines;
  }

  // 1. Status code assertion
  if (Array.isArray(exp.status) && exp.status.length > 0) {
    lines.push(
      `pm.test("[${tcId}] HTTP status is in ${JSON.stringify(exp.status)}", function () {`,
      `  pm.expect(${JSON.stringify(exp.status)}, "Actual status: " + pm.response.code + ", body: " + rawText.slice(0, 200)).to.include(pm.response.code);`,
      `});`,
    );
  }

  // 2. Content-Type & JSON clean check
  if (exp.mustBeJson || exp.contentType) {
    lines.push(
      `pm.test("[${tcId}] Response Content-Type is application/json and valid JSON", function () {`,
      `  pm.expect(respContentType.toLowerCase()).to.include("application/json");`,
      `  pm.expect(jsonData, "Expected valid JSON body, got: " + rawText.slice(0, 200)).to.be.an("object");`,
      `});`,
    );
  }

  // 3. Forbid stack trace / HTML error page
  if (exp.forbidStackTrace) {
    lines.push(
      `pm.test("[${tcId}] Response does not expose HTML error page or stack trace", function () {`,
      `  pm.expect(rawText).to.not.match(/<!DOCTYPE html>|<html|<pre>|SyntaxError:|TypeError:|at\\s+\\S+\\.js:\\d+/i);`,
      `});`,
    );
  }

  // 4. Schema validation
  if (exp.schema) {
    lines.push(
      `pm.test("[${tcId}] Response matches JSON Schema '${exp.schema}'", function () {`,
      `  pm.expect(jsonData, "Body is not valid JSON").to.be.an("object");`,
      `  const validate = ajv.compile(schemas["${exp.schema}"]);`,
      `  const valid = validate(jsonData);`,
      `  pm.expect(valid, "Schema errors: " + JSON.stringify(validate.errors)).to.be.true;`,
      `});`,
    );
  }

  // 5. Business math assertions for apply-coupon
  if (typeof exp.discount_amount === "number") {
    lines.push(
      `pm.test("[${tcId}] discount_amount equals ${exp.discount_amount}", function () {`,
      `  pm.expect(jsonData, "Expected JSON response").to.be.an("object");`,
      `  pm.expect(jsonData.discount_amount).to.eql(${exp.discount_amount});`,
      `});`,
    );
  }
  if (typeof exp.final_amount === "number") {
    lines.push(
      `pm.test("[${tcId}] final_amount equals ${exp.final_amount}", function () {`,
      `  pm.expect(jsonData, "Expected JSON response").to.be.an("object");`,
      `  pm.expect(jsonData.final_amount).to.eql(${exp.final_amount});`,
      `});`,
    );
  }
  if (Array.isArray(exp.discount_amount_range) && exp.discount_amount_range.length === 2) {
    const [lo, hi] = exp.discount_amount_range;
    lines.push(
      `pm.test("[${tcId}] discount_amount is in range [${lo}, ${hi}]", function () {`,
      `  pm.expect(jsonData, "Expected JSON response").to.be.an("object");`,
      `  pm.expect(jsonData.discount_amount).to.be.at.least(${lo}).and.at.most(${hi});`,
      `});`,
    );
  }
  if (exp.final_amount_formula) {
    lines.push(
      `pm.test("[${tcId}] final_amount satisfies total_amount - discount_amount >= 0", function () {`,
      `  pm.expect(jsonData, "Expected JSON response").to.be.an("object");`,
      `  const reqObj = JSON.parse(pm.variables.get("requestBody") || "{}");`,
      `  pm.expect(jsonData.final_amount).to.eql(reqObj.total_amount - jsonData.discount_amount);`,
      `  pm.expect(jsonData.final_amount).to.be.at.least(0);`,
      `});`,
    );
  }
  if (typeof exp.min_final_amount === "number") {
    lines.push(
      `pm.test("[${tcId}] final_amount >= ${exp.min_final_amount} (never negative)", function () {`,
      `  pm.expect(jsonData, "Expected JSON response").to.be.an("object");`,
      `  pm.expect(jsonData.final_amount).to.be.at.least(${exp.min_final_amount});`,
      `});`,
    );
  }

  // 6. Error presence & priority message check
  if (exp.hasError) {
    lines.push(
      `pm.test("[${tcId}] Error response contains non-empty 'error' message", function () {`,
      `  pm.expect(jsonData, "Expected JSON error object").to.be.an("object");`,
      `  pm.expect(jsonData.error).to.be.a("string").and.not.empty;`,
      `});`,
    );
  }
  if (Array.isArray(exp.errorContainsAny) && exp.errorContainsAny.length > 0) {
    lines.push(
      `pm.test("[${tcId}] Error message prioritizes expected condition (${exp.errorContainsAny.join(" / ")})", function () {`,
      `  pm.expect(jsonData, "Expected JSON error object").to.be.an("object");`,
      `  const errMsg = String(jsonData.error || "").toLowerCase();`,
      `  const matched = ${JSON.stringify(exp.errorContainsAny)}.some((kw) => errMsg.includes(kw.toLowerCase()));`,
      `  pm.expect(matched, "Actual error: " + jsonData.error).to.be.true;`,
      `});`,
    );
  }

  // 7. Message check (coupon-usage 200)
  if (typeof exp.message === "string") {
    lines.push(
      `pm.test("[${tcId}] Response message equals '${exp.message}'", function () {`,
      `  pm.expect(jsonData, "Expected JSON response").to.be.an("object");`,
      `  pm.expect(jsonData.message).to.eql(${JSON.stringify(exp.message)});`,
      `});`,
    );
  }

  // 8. XSS / No raw script reflection
  if (exp.noRawScriptReflection) {
    lines.push(
      `pm.test("[${tcId}] Response does not reflect raw <script> tag", function () {`,
      `  pm.expect(rawText.toLowerCase()).to.not.include("<script>");`,
      `});`,
    );
  }

  // 9. Sensitive data leakage check
  const forbidden = Array.isArray(exp.forbiddenResponseStrings)
    ? exp.forbiddenResponseStrings
    : ["super_secret_key_that_should_not_be_here", "SQLITE_"];
  lines.push(
    `pm.test("[${tcId}] Response does not leak sensitive server/database information", function () {`,
    `  const forbidden = ${JSON.stringify(forbidden)};`,
    `  forbidden.forEach((s) => { pm.expect(rawText).to.not.include(s); });`,
    `});`,
  );

  // 10. Implicit schema check when 200 OK on standard cases without explicit schema
  if (!exp.schema && Array.isArray(exp.status) && exp.status.length === 1 && exp.status[0] === 200) {
    const defaultSchema = api === "apply-coupon" ? "applyCouponSuccess200" : "couponUsageSuccess200";
    lines.push(
      `pm.test("[${tcId}] 200 OK body conforms to '${defaultSchema}' schema", function () {`,
      `  pm.expect(jsonData, "Body is not valid JSON").to.be.an("object");`,
      `  const validate = ajv.compile(schemas["${defaultSchema}"]);`,
      `  pm.expect(validate(jsonData), "Schema errors: " + JSON.stringify(validate.errors)).to.be.true;`,
      `});`,
    );
  }

  return lines;
}

function buildRequestItem(itemSpec) {
  const { name, endpointPath, customHeaders } = itemSpec;
  const contentType =
    (customHeaders && (customHeaders["Content-Type"] || customHeaders["content-type"])) ||
    "application/json";
  const pathSegments = endpointPath.replace(/^\//, "").split("/");

  return {
    name,
    event: [
      {
        listen: "prerequest",
        script: {
          type: "text/javascript",
          exec: buildPreRequestScript(itemSpec),
        },
      },
      {
        listen: "test",
        script: {
          type: "text/javascript",
          exec: buildTestsScript(itemSpec),
        },
      },
    ],
    request: {
      method: "POST",
      header: [
        { key: "Content-Type", value: contentType, type: "text" },
        { key: "X-Student-Id", value: "{{studentId}}", type: "text" },
      ],
      body: {
        mode: "raw",
        raw: "{{requestBody}}",
        options: {
          raw: {
            language: contentType.includes("json") ? "json" : "text",
          },
        },
      },
      url: {
        raw: `{{baseUrl}}${endpointPath}`,
        host: ["{{baseUrl}}"],
        path: pathSegments,
      },
      description: `${itemSpec.tcId} | ${itemSpec.technique || ""} | ${itemSpec.title || ""}`,
    },
    response: [],
  };
}

function expandTestCaseToItems(tc) {
  const defaultPath = tc.api === "apply-coupon" ? "/api/apply-coupon" : "/api/coupon-usage";
  const items = [];

  if (Array.isArray(tc.steps) && tc.steps.length > 0) {
    const letters = "abcdefghijklmnopqrstuvwxyz";
    tc.steps.forEach((step, idx) => {
      const suffix = letters[idx] || String(idx + 1);
      const stepPath = step.endpoint
        ? step.endpoint.replace(/^POST\s+/i, "").trim()
        : defaultPath;
      const stepApi = stepPath.includes("coupon-usage") ? "coupon-usage" : "apply-coupon";
      items.push(
        buildRequestItem({
          tcId: `${tc.id}${suffix}`,
          name: `${tc.id}${suffix}: ${step.name || tc.title}`,
          api: stepApi,
          endpointPath: stepPath,
          technique: tc.technique,
          title: step.name || tc.title,
          auth: step.auth || tc.auth,
          requestObj: step.request,
          rawBody: step.rawBody,
          customHeaders: step.headers,
          expected: step.expected || tc.expected,
          concurrency: null,
        }),
      );
    });
    return items;
  }

  if (typeof tc.repeatCount === "number" && tc.repeatCount > 1) {
    const letters = "abcdefghijklmnopqrstuvwxyz";
    for (let i = 0; i < tc.repeatCount; i++) {
      const suffix = letters[i] || String(i + 1);
      items.push(
        buildRequestItem({
          tcId: `${tc.id}${suffix}`,
          name: `${tc.id}${suffix}: ${tc.title} (Call ${i + 1}/${tc.repeatCount})`,
          api: tc.api,
          endpointPath: defaultPath,
          technique: tc.technique,
          title: tc.title,
          auth: tc.auth,
          requestObj: tc.request,
          rawBody: tc.rawBody,
          customHeaders: tc.headers,
          expected: tc.expected,
          concurrency: null,
        }),
      );
    }
    return items;
  }

  items.push(
    buildRequestItem({
      tcId: tc.id,
      name: `${tc.id}: ${tc.title}`,
      api: tc.api,
      endpointPath: defaultPath,
      technique: tc.technique,
      title: tc.title,
      auth: tc.auth,
      requestObj: tc.request,
      rawBody: tc.rawBody,
      customHeaders: tc.headers,
      expected: tc.expected,
      concurrency: tc.concurrency || null,
    }),
  );
  return items;
}

function groupIntoFolders(apiKey, apiFolderTitle) {
  const categoryOrder = [
    { key: "Domain Partitioning & BVA", label: "Domain Partitioning & BVA" },
    { key: "State Transitions", label: "State Transitions (Usage Count C5)" },
    { key: "Security Testing", label: "Security Testing (SEC-01 to SEC-07)" },
    { key: "Schema Validation & Protocol", label: "Schema Validation & Protocol" },
    { key: "Extended (Student-Designed)", label: "Extended (Student-Designed)" },
  ];

  const apiCases = testData.testCases.filter((tc) => tc.api === apiKey);
  const subFolders = [];
  let includedCount = 0;

  categoryOrder.forEach((cat, idx) => {
    const matched = apiCases.filter((tc) => tc.category === cat.key);
    includedCount += matched.length;
    const items = [];
    for (const tc of matched) {
      items.push(...expandTestCaseToItems(tc));
    }
    subFolders.push({
      name: `${apiKey === "apply-coupon" ? "1" : "2"}.${idx + 1} ${cat.label} (${matched.length} TCs)`,
      item: items,
    });
  });

  if (includedCount !== apiCases.length) {
    throw new Error(
      `Category mismatch for ${apiKey}: included ${includedCount} of ${apiCases.length} TCs`,
    );
  }

  return {
    name: `${apiFolderTitle} (${apiCases.length} TCs)`,
    item: subFolders,
  };
}

const collection = {
  info: {
    _postman_id: stableUuid("FR-09-Discount-Coupons-Collection-23120352"),
    name: "FR-09: Discount coupons",
    description:
      "API Testing Collection for FR-09: Mã Giảm Giá (Discount Coupons) covering 80 independent test cases (40 POST /api/apply-coupon + 40 POST /api/coupon-usage). Student ID: 23120352.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  event: [
    {
      listen: "prerequest",
      script: {
        type: "text/javascript",
        exec: [
          "// Collection-level Pre-request Script (FR-09: Discount coupons)",
          "const sid = pm.environment.get('studentId') || '23120352';",
          "pm.request.headers.upsert({ key: 'X-Student-Id', value: sid });",
        ],
      },
    },
  ],
  item: [
    groupIntoFolders("apply-coupon", "1. POST /api/apply-coupon"),
    groupIntoFolders("coupon-usage", "2. POST /api/coupon-usage"),
  ],
};

const environment = {
  id: stableUuid("EShop-Local-FR09-Environment-23120352"),
  name: "EShop Local - FR-09",
  values: [
    { key: "baseUrl", value: "http://localhost:3000", type: "default", enabled: true },
    { key: "studentId", value: "23120352", type: "default", enabled: true },
    { key: "signingSecret", value: "hw06-fr09-hmac-secret-23120352", type: "secret", enabled: true },
    {
      key: "jwtSecret",
      value: "super_secret_key_that_should_not_be_here",
      type: "secret",
      enabled: true,
    },
    { key: "userIdsJson", value: "{}", type: "default", enabled: true },
    { key: "userRolesJson", value: "{}", type: "default", enabled: true },
    { key: "couponIdsJson", value: "{}", type: "default", enabled: true },
    { key: "requestBody", value: "", type: "default", enabled: true },
    { key: "currentAuthHeader", value: "", type: "default", enabled: true },
    { key: "lastTcId", value: "", type: "default", enabled: true },
  ],
  _postman_variable_scope: "environment",
};

fs.writeFileSync(collectionOutPath, JSON.stringify(collection, null, 2) + "\n", "utf8");
fs.writeFileSync(environmentOutPath, JSON.stringify(environment, null, 2) + "\n", "utf8");

let totalItems = 0;
function countItems(nodes) {
  for (const n of nodes) {
    if (Array.isArray(n.item)) countItems(n.item);
    else totalItems++;
  }
}
countItems(collection.item);

console.log(`[GEN] Wrote Collection:  ${collectionOutPath} (${totalItems} request items covering ${testData.testCases.length} TCs)`);
console.log(`[GEN] Wrote Environment: ${environmentOutPath} (${environment.values.length} variables)`);
