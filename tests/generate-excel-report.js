#!/usr/bin/env node
/**
 * Generate EShop-API-Test-Cases-and-Summary.xlsx (Requirement ID 19)
 *
 * Reads all 240 test cases (FR-02: 40, FR-09: 80, FR-17: 120) from:
 *  - tests/fr02/{fr02-testdata.json, results/fr02-testcases-results.json}
 *  - tests/fr09/{fr09-testdata.json, results/fr09-testcases-results.json}
 *  - tests/fr17/{fr17-testdata.json, results/fr17-testcases-results.json}
 * Combines Human Audit decisions/revisions, Student-Extended "Why AI Missed" rationales,
 * live Newman + SQLite DB verification results, and the 26 GitHub Issues (#1-#26)
 * into a multi-sheet formatted Excel workbook with live formulas.
 *
 * Usage:
 *  node tests/generate-excel-report.js
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// Resolve exceljs from local or global npm root
let ExcelJS;
try {
  ExcelJS = require("exceljs");
} catch {
  const globalRoot = execSync("npm root -g", { encoding: "utf8" }).trim();
  ExcelJS = require(path.join(globalRoot, "exceljs"));
}

const submissionDir = path.resolve(__dirname, "..");
const outPath = path.join(submissionDir, "EShop-API-Test-Cases-and-Summary.xlsx");

// ============================================================================
// 1. Audit revisions (FR-02 4 INCOMPLETE cases fixed) & Extended "Why AI Missed"
// ============================================================================
const FR02_AUDIT_REVISIONS = {
  "FR02-TC23": {
    status: "INCOMPLETE (Fixed)",
    note: "Audit INCOMPLETE: Script tự seed mật khẩu plaintext rồi tự kiểm tra lại chính bản ghi đó chưa chứng minh hành vi lưu trữ của SUT. Bản sửa: bổ sung kiểm tra read-only trên tài khoản gốc do SUT khởi tạo (auditSutUserEmail: 'test@eshop.com', đối chiếu 'Test1234!') trong fr02-testdata.json & fr02-db-manager.js.",
  },
  "FR02-TC26": {
    status: "INCOMPLETE (Fixed)",
    note: "Audit INCOMPLETE: Gửi payload SQLi ở trường password trên user tồn tại nhưng bỏ trống dbPostCheck. Bản sửa: bổ sung dbPostCheck { login_attempts: 1, locked_until: null } để xác minh DB tăng bộ đếm bình thường và không bị corrupt.",
  },
  "FR02-TC28": {
    status: "INCOMPLETE (Fixed)",
    note: "Audit INCOMPLETE: Chỉ kiểm tra định dạng/claims chuỗi JWT trả về mà chưa xác minh vế sau của FR-02 (gửi token qua Authorization: Bearer ở endpoint có xác thực). Bản sửa: bổ sung followUpAuthCheck (GET /api/orders/my-orders kèm Bearer token, kỳ vọng 200).",
  },
  "FR02-TC29": {
    status: "INCOMPLETE (Fixed)",
    note: "Audit INCOMPLETE: Khẳng định cứng chuỗi exactError dễ gãy và chưa đối chiếu trực tiếp với FR02-TC03 (chống User Enumeration). Bản sửa: thay bằng mustMatchErrorOfTc: 'FR02-TC03' và forbiddenErrorKeywords (attempts, remaining, not found, wrong password).",
  },
};

const EXTENDED_WHY_AI_MISSED = {
  // FR-02 (5 Extended)
  "FR02-TC36": "[Model limitations & API characteristics] AI coi email là chuỗi tĩnh nên chỉ test S3 (Locked) bằng đúng chuỗi seed; SQLite so sánh '=' phân biệt hoa/thường (BINARY collation) nếu không chuẩn hóa LOWER(TRIM(email)).",
  "FR02-TC37": "[Prompt quality] Prompt nhấn mạnh mỗi TC tự dựng 1 tập dữ liệu độc lập cho 1 tài khoản, khiến AI chỉ mô hình hóa FSM đơn người dùng (single-actor) và bỏ qua cô lập đa tài khoản (multi-tenant side effects).",
  "FR02-TC38": "[Model limitations & API characteristics] AI mặc định tư duy luồng tuần tự (request -> response nối tiếp), ít tự sinh kịch bản đồng thời (Race Condition / TOCTOU) cho thao tác đọc-tính-ghi trên DB.",
  "FR02-TC39": "[Prompt quality & API characteristics] Prompt ấn định Body (JSON) và nhấn mạnh JSON Schema, nên AI giả định payload luôn parse được, bỏ qua tầng Express body-parser (Malformed JSON / text/plain dễ trả HTML stack trace).",
  "FR02-TC40": "[Prompt quality & API characteristics] Prompt khoanh vùng chặt vào POST /api/login, khiến AI chỉ kiểm tra cấu trúc JWT trả về (TC28) mà bỏ sót kiểm thử liên endpoint với JWT giả mạo (tampered payload / alg: none).",

  // FR-09 apply-coupon (5 Extended)
  "FR09-AC-TC36": "[Model limitations & API characteristics] AI chỉ thử khớp chính xác/rỗng/không tồn tại, bỏ qua thói quen copy-paste (chữ thường, khoảng trắng đầu/cuối) và so sánh phân biệt hoa-thường mặc định của SQLite.",
  "FR09-AC-TC37": "[Model limitations] AI chỉ thử số âm (-100000) và chuỗi sai kiểu, bỏ sót biên total_amount = 0 với min_order_amount = 0 và trường hợp thiếu hoàn toàn field bắt buộc total_amount.",
  "FR09-AC-TC38": "[Model limitations & Prompt quality] AI sinh test cô lập 1 điều kiện/TC (1-way testing), không kiểm tra thứ tự ưu tiên báo lỗi khi vi phạm đồng thời nhiều điều kiện (C2 hết hạn + C3 chưa đủ ngưỡng).",
  "FR09-AC-TC39": "[Prompt quality & Model limitations] Bộ 35 TC gốc chỉ gửi 1 request/TC, chưa kiểm chứng tính idempotent khi gọi preview apply-coupon nhiều lần liên tiếp không làm tiêu thụ lượt C5.",
  "FR09-AC-TC40": "[Prompt quality & API characteristics] Nhóm Schema chỉ thử JSON hợp lệ cú pháp, bỏ sót lỗi tầng parser/middleware body-parser (Malformed JSON & Content-Type: text/plain).",

  // FR-09 coupon-usage (5 Extended)
  "FR09-CU-TC36": "[Model limitations & API characteristics] Nhóm State Transition chạy tuần tự 1 request/lần, bỏ sót tranh chấp đồng thời Race Condition / TOCTOU khi gửi song song 5 requests lúc chỉ còn 1 lượt C5.",
  "FR09-CU-TC37": "[Model limitations & API characteristics] AI chỉ thử 1.5, null, SQLi/XSS, object; bỏ sót các kiểu dễ bị JS/SQLite ép kiểu ngầm (boolean true -> 1, array [1], numeric string '1').",
  "FR09-CU-TC38": "[Model limitations & API characteristics] Nhóm JWT chỉ kiểm tra mật mã (chữ ký, exp, alg: none), bỏ sót Orphaned JWT (user id=999999 không còn tồn tại trong DB khi SQLite tắt foreign_keys).",
  "FR09-CU-TC39": "[API characteristics & Prompt quality] Bộ 35 TC chỉ thử {} với application/json, bỏ sót Content-Type: text/plain / body rỗng khiến req.body === undefined gây crash TypeError 500.",
  "FR09-CU-TC40": "[Prompt quality] Yêu cầu tách 35 TC độc lập cho từng API khiến AI không sinh luồng kiểm chứng đồng bộ liên endpoint (apply-coupon 200 -> coupon-usage 200 -> apply-coupon 400 C5).",

  // FR-17 GET (5 Extended)
  "FR17-GET-TC36": "[Model limitations & API characteristics] Chỉ test thiếu header (TC22) và Bearer rỗng (TC23), bỏ qua lỗi middleware chỉ cắt split(' ')[1] chấp nhận Basic <valid_jwt>.",
  "FR17-GET-TC37": "[Model limitations & API characteristics] TC27 chỉ test role='user' đang tồn tại, chưa kiểm tra Stale/Orphan Admin JWT (admin đã bị xóa hoặc hạ quyền trong DB).",
  "FR17-GET-TC38": "[Model limitations] TC05 mới thử now+60s, TC04 dùng năm 2020 quá xa; TC08 chỉ thử cận trên 100 cho percent, bỏ sót cận trên fixed (999999999, 12.5) và biên expired_at = now - 1s.",
  "FR17-GET-TC39": "[Model limitations] TC11 chỉ thử cận dưới 1 ký tự ('G'), bỏ sót cận trên độ dài chuỗi code (255 ký tự) và encoding UTF-8 tiếng Việt có dấu.",
  "FR17-GET-TC40": "[Prompt quality & Model limitations] Nhóm Schema/Protocol chỉ kiểm tra Content-Type: application/json, bỏ sót Security/Cache Headers (Cache-Control: no-store, X-Content-Type-Options) và sai method PUT.",

  // FR-17 POST (5 Extended)
  "FR17-POST-TC36": "[Model limitations & API characteristics] Chỉ test thiếu code (TC03), thiếu type (TC07) và {} (TC35), bỏ sót thiếu riêng lẻ 4 trường còn lại và bẫy max_uses_per_user || 1.",
  "FR17-POST-TC37": "[Model limitations & API characteristics] TC16 chỉ test 0 (falsy), bỏ sót -1 (truthy trong JS nên ghi thẳng -1 vào SQLite) và số thực 1.5.",
  "FR17-POST-TC38": "[Model limitations & API characteristics] TC04 chỉ thử '', TC19-TC21 chỉ thử trùng chính xác; bỏ sót code toàn khoảng trắng ('   ') và trùng khác hoa/thường hoặc có khoảng trắng thừa.",
  "FR17-POST-TC39": "[Model limitations] TC06 chỉ thử 'cashback', chưa kiểm tra phân biệt hoa/thường của enum type ('PERCENT', 'Fixed') và giới hạn độ dài code cực lớn (10.000 ký tự — DoS).",
  "FR17-POST-TC40": "[Prompt quality & API characteristics] Bộ POST thiếu alg: none / Bearer rỗng so với GET/DELETE và chưa kiểm tra Express parser (Malformed JSON / text/plain) dễ trả HTML 500.",

  // FR-17 DELETE (5 Extended)
  "FR17-DEL-TC36": "[Model limitations & API characteristics] TC14-TC18 chỉ kiểm tra bảng coupons (couponExists: false), bỏ sót bản ghi mồ côi (Orphaned Records) trong bảng coupon_usage khi SQLite tắt FOREIGN KEY CASCADE.",
  "FR17-DEL-TC37": "[Prompt quality & Model limitations] TC20 chỉ gọi 1 lần vào ID giả 888888, chưa thử Double-DELETE thật 2 lần liên tiếp trên cùng bản ghi vừa seed (200 -> 404).",
  "FR17-DEL-TC38": "[Model limitations] Mới thử 0, -1, 'abc', '1.5', INT32_MAX; bỏ sót số vượt 64-bit (99999999999999999999), ký pháp khoa học (1e2), NaN và Infinity.",
  "FR17-DEL-TC39": "[Model limitations] Chỉ thử chuỗi ngẫu nhiên 'abc', bỏ sót lỗi nhầm lẫn phổ biến khi client truyền mã code đang tồn tại thay vì numeric :id.",
  "FR17-DEL-TC40": "[Prompt quality & API characteristics] Chưa kiểm tra thiếu path param (DELETE /api/admin/coupons/ tránh HTML 404) và xóa dữ liệu bằng Orphan Admin JWT / sai Auth Scheme Basic.",
};

// ============================================================================
// 2. 26 Real SUT Bugs (GitHub Issues #1 - #26)
// ============================================================================
const BUGS = [
  // FR-02 (6 bugs)
  {
    bugId: "BUG-FR02-01", issue: "#1", feature: "FR-02", endpoint: "POST /api/login",
    severity: "Critical", spec: "SEC-01, api_spec §1.2", detectedBy: "AI + Audit",
    tcs: ["FR02-TC22", "FR02-TC23", "FR02-TC31"],
    desc: "Rò rỉ user.password (plaintext) & user.reset_token trong response 200 OK; DB lưu mật khẩu plaintext (test@eshop.com)",
    rootCause: "server.js:35,52 (SELECT * trả thẳng user), server.js:23-24,46 (lưu/so sánh plaintext)",
  },
  {
    bugId: "BUG-FR02-02", issue: "#2", feature: "FR-02", endpoint: "POST /api/login",
    severity: "High", spec: "FR-02", detectedBy: "AI + Audit",
    tcs: ["FR02-TC09", "FR02-TC13", "FR02-TC14", "FR02-TC15", "FR02-TC26"],
    desc: "Bộ đếm login_attempts tăng +2 thay vì +1 mỗi lần sai, khóa tài khoản sớm ngay từ lần sai thứ 2",
    rootCause: "server.js:54 (user.login_attempts + 2)",
  },
  {
    bugId: "BUG-FR02-03", issue: "#3", feature: "FR-02", endpoint: "POST /api/login",
    severity: "High", spec: "FR-02", detectedBy: "AI + Audit",
    tcs: ["FR02-TC15", "FR02-TC21"],
    desc: "Thời gian khóa tài khoản là 180s thay vì 30s và không reset chu kỳ bộ đếm khi thử sai sau khi hết hạn khóa",
    rootCause: "server.js:57 (Date.now() + 180000) & thiếu reset khi locked_until đã quá hạn",
  },
  {
    bugId: "BUG-FR02-04", issue: "#4", feature: "FR-02", endpoint: "POST /api/login",
    severity: "High", spec: "SEC-02, FR-02", detectedBy: "AI + Audit",
    tcs: ["FR02-TC28"],
    desc: "JWT Token cấp từ POST /api/login thiếu claim thời hạn hết hạn (exp)",
    rootCause: "server.js:51 (jwt.sign không truyền expiresIn)",
  },
  {
    bugId: "BUG-FR02-05", issue: "#5", feature: "FR-02", endpoint: "POST /api/login",
    severity: "Medium", spec: "FR-02", detectedBy: "Student-Extended",
    tcs: ["FR02-TC36"],
    desc: "Không chuẩn hóa email (LOWER(TRIM(email))) khiến tài khoản đang bị khóa trả 401 thay vì 403 với email chữ hoa/khoảng trắng",
    rootCause: "server.js:35 (WHERE email = ? phân biệt hoa/thường & khoảng trắng)",
  },
  {
    bugId: "BUG-FR02-06", issue: "#6", feature: "FR-02", endpoint: "POST /api/login",
    severity: "Medium", spec: "SEC-05", detectedBy: "Student-Extended",
    tcs: ["FR02-TC39"],
    desc: "Gửi Malformed JSON hoặc Content-Type: text/plain trả 400/500 kèm text/html Express Stack Trace",
    rootCause: "server.js:12 (thiếu JSON error middleware), server.js:33 (destructuring req.body khi undefined)",
  },

  // FR-09 (11 bugs)
  {
    bugId: "BUG-FR09-01", issue: "#7", feature: "FR-09", endpoint: "POST /api/apply-coupon",
    severity: "Critical", spec: "FR-09, api_spec §5.1", detectedBy: "AI + Audit",
    tcs: ["FR09-AC-TC01", "FR09-AC-TC09", "FR09-AC-TC10", "FR09-AC-TC12", "FR09-AC-TC31"],
    desc: "Sai công thức giảm giá percent (total * (1 - discount_value) thay vì total * discount_value / 100), sinh discount_amount âm & phóng đại final_amount",
    rootCause: "server.js:399-401,419-421 (Math.floor(total_amount * (1 - coupon.discount_value)))",
  },
  {
    bugId: "BUG-FR09-02", issue: "#8", feature: "FR-09", endpoint: "POST /api/apply-coupon",
    severity: "High", spec: "FR-09 (C3)", detectedBy: "AI + Student-Extended",
    tcs: ["FR09-AC-TC08", "FR09-AC-TC37"],
    desc: "Sai toán tử điều kiện C3 (> thay vì >=), từ chối đơn hàng đúng bằng ngưỡng (300,000 = 300,000 và 0 = 0)",
    rootCause: "server.js:379 (total_amount > coupon.min_order_amount)",
  },
  {
    bugId: "BUG-FR09-03", issue: "#9", feature: "FR-09", endpoint: "POST /api/apply-coupon",
    severity: "High", spec: "FR-09, api_spec §5.1", detectedBy: "AI + Audit",
    tcs: ["FR09-AC-TC13"],
    desc: "Cho phép final_amount âm (-50,000 VND) khi mã fixed có discount_value > total_amount",
    rootCause: "server.js:403-406,423-425 (không chặn sàn Math.max(0, ...))",
  },
  {
    bugId: "BUG-FR09-04", issue: "#10", feature: "FR-09", endpoint: "POST /api/apply-coupon",
    severity: "Critical", spec: "FR-09 (C4), SEC-02", detectedBy: "AI + Audit",
    tcs: ["FR09-AC-TC23", "FR09-AC-TC24", "FR09-AC-TC25"],
    desc: "Thiếu middleware authenticateToken, chấp nhận gọi POST /api/apply-coupon không có JWT / JWT sai chữ ký / JWT hết hạn",
    rootCause: "server.js:363 (thiếu authenticateToken)",
  },
  {
    bugId: "BUG-FR09-05", issue: "#11", feature: "FR-09", endpoint: "POST /api/apply-coupon",
    severity: "Critical", spec: "FR-09 (C4, C5), SEC-02", detectedBy: "AI + Audit",
    tcs: ["FR09-AC-TC26", "FR09-AC-TC27"],
    desc: "Lỗ hổng IDOR & Bypass C5: tin cậy req.body.user_id thay vì req.user.id và bỏ qua kiểm tra C5 khi bỏ trống user_id",
    rootCause: "server.js:364,386-433 (đọc req.body.user_id, nhánh else bỏ qua đếm coupon_usage)",
  },
  {
    bugId: "BUG-FR09-06", issue: "#12", feature: "FR-09", endpoint: "POST /api/apply-coupon",
    severity: "Low", spec: "FR-09 (C1)", detectedBy: "Student-Extended",
    tcs: ["FR09-AC-TC36"],
    desc: "Không chuẩn hóa code (chữ hoa/thường & khoảng trắng đầu/cuối) khiến ' fr09_ac_tc36 ' trả 404",
    rootCause: "server.js:370 (WHERE code = ? không UPPER(TRIM(...)))",
  },
  {
    bugId: "BUG-FR09-07", issue: "#13", feature: "FR-09", endpoint: "POST /api/apply-coupon",
    severity: "Medium", spec: "FR-09 (C2, C3)", detectedBy: "Student-Extended",
    tcs: ["FR09-AC-TC38"],
    desc: "Sai thứ tự ưu tiên lỗi đa điều kiện (C2 Hết hạn + C3 Chưa đủ ngưỡng): kiểm tra C3 trước C2",
    rootCause: "server.js:379-384 (if (total_amount > min_order_amount) bọc ngoài expiry < now)",
  },
  {
    bugId: "BUG-FR09-08", issue: "#14", feature: "FR-09", endpoint: "POST /api/apply-coupon & POST /api/coupon-usage",
    severity: "Medium", spec: "SEC-01, REST Protocol", detectedBy: "Student-Extended",
    tcs: ["FR09-AC-TC40", "FR09-CU-TC39"],
    desc: "Malformed JSON, Content-Type: text/plain hoặc body rỗng gây crash 500 và lộ text/html Express Stack Trace",
    rootCause: "server.js:12 (thiếu JSON error middleware), server.js:364 & 445 (destructuring req.body khi undefined)",
  },
  {
    bugId: "BUG-FR09-09", issue: "#15", feature: "FR-09", endpoint: "POST /api/coupon-usage",
    severity: "Critical", spec: "FR-09 (C1, C2), SEC-04/05", detectedBy: "AI + Student-Extended",
    tcs: [
      "FR09-CU-TC04", "FR09-CU-TC05", "FR09-CU-TC06", "FR09-CU-TC07", "FR09-CU-TC08",
      "FR09-CU-TC09", "FR09-CU-TC10", "FR09-CU-TC11", "FR09-CU-TC12",
      "FR09-CU-TC28", "FR09-CU-TC29", "FR09-CU-TC34", "FR09-CU-TC37",
    ],
    desc: "POST /api/coupon-usage không validate coupon_id (không tồn tại, inactive, hết hạn, 0/-1/1.5, null, SQLi, XSS, object, ép kiểu ngầm true/[1]/'1'), chèn dòng rác vào DB",
    rootCause: "server.js:444-454 (INSERT thẳng không validate kiểu/tồn tại/trạng thái; tắt foreign_keys)",
  },
  {
    bugId: "BUG-FR09-10", issue: "#16", feature: "FR-09", endpoint: "POST /api/coupon-usage",
    severity: "Critical", spec: "FR-09 (C5)", detectedBy: "AI + Student-Extended",
    tcs: ["FR09-CU-TC14", "FR09-CU-TC17", "FR09-CU-TC19", "FR09-CU-TC36"],
    desc: "POST /api/coupon-usage không kiểm soát giới hạn max_uses_per_user (C5) cả tuần tự lẫn đồng thời (Race Condition TOCTOU 5/5 song song trả 200, DB ghi 5 dòng)",
    rootCause: "server.js:444-454 (không đếm usage_count, không có transaction khóa ghi nguyên tử)",
  },
  {
    bugId: "BUG-FR09-11", issue: "#17", feature: "FR-09", endpoint: "POST /api/coupon-usage",
    severity: "High", spec: "FR-09 (C4), SEC-02", detectedBy: "Student-Extended",
    tcs: ["FR09-CU-TC38"],
    desc: "POST /api/coupon-usage chấp nhận Orphaned JWT (user không tồn tại id=999999) và chèn bản ghi mồ côi vào DB",
    rootCause: "server.js:100-110 (authenticateToken không kiểm tra user tồn tại trong DB; tắt foreign_keys)",
  },

  // FR-17 (9 bugs)
  {
    bugId: "BUG-FR17-01", issue: "#18", feature: "FR-17", endpoint: "GET / POST / DELETE coupons",
    severity: "Critical", spec: "FR-12, FR-17, SEC-03", detectedBy: "AI + Audit",
    tcs: ["FR17-GET-TC27", "FR17-POST-TC26", "FR17-DEL-TC27"],
    desc: "Leo thang đặc quyền (Privilege Escalation): cả 3 API không kiểm tra req.user.role === 'admin', cho phép user thường đọc, tạo và xóa coupon",
    rootCause: "server.js:356,457,483 (chỉ gắn authenticateToken, thiếu middleware requireAdmin)",
  },
  {
    bugId: "BUG-FR17-02", issue: "#19", feature: "FR-17", endpoint: "GET / DELETE coupons",
    severity: "High", spec: "SEC-02, RFC 6750", detectedBy: "Student-Extended",
    tcs: ["FR17-GET-TC36", "FR17-DEL-TC40"],
    desc: "Bỏ qua kiểm tra Auth Scheme (split(' ')[1]), chấp nhận Authorization: Basic <valid_jwt> để đọc/xóa coupon",
    rootCause: "server.js:101-103 (không kiểm tra tiền tố 'Bearer ')",
  },
  {
    bugId: "BUG-FR17-03", issue: "#20", feature: "FR-17", endpoint: "GET / DELETE coupons",
    severity: "High", spec: "FR-12, SEC-02, SEC-03", detectedBy: "Student-Extended",
    tcs: ["FR17-GET-TC37", "FR17-DEL-TC40"],
    desc: "Chấp nhận Stale / Orphaned Admin JWT (Admin đã bị xóa khỏi DB hoặc hạ quyền xuống user) để đọc danh sách và xóa coupon",
    rootCause: "server.js:105-109 (authenticateToken không truy vấn đối chiếu user/role hiện hành trong DB)",
  },
  {
    bugId: "BUG-FR17-04", issue: "#21", feature: "FR-17", endpoint: "POST /api/admin/coupons",
    severity: "Critical", spec: "FR-17, api_spec §6.4, SEC-04", detectedBy: "AI + Student-Extended",
    tcs: [
      "FR17-POST-TC03", "FR17-POST-TC04", "FR17-POST-TC06", "FR17-POST-TC07", "FR17-POST-TC08",
      "FR17-POST-TC09", "FR17-POST-TC12", "FR17-POST-TC14", "FR17-POST-TC15", "FR17-POST-TC16",
      "FR17-POST-TC22", "FR17-POST-TC28", "FR17-POST-TC34", "FR17-POST-TC35", "FR17-POST-TC36",
      "FR17-POST-TC37", "FR17-POST-TC38", "FR17-POST-TC39",
    ],
    desc: "POST /api/admin/coupons hoàn toàn thiếu validation đầu vào, BVA, type safety và mắc bẫy max_uses_per_user || 1 (ghi dữ liệu rác, NULL, -1, 1.5, '   ', 10k ký tự, 'PERCENT', <script> vào SQLite với 200 OK)",
    rootCause: "server.js:458-480 (thiếu validation, max_uses_per_user || 1), database.js:29-38 (thiếu NOT NULL/CHECK)",
  },
  {
    bugId: "BUG-FR17-05", issue: "#22", feature: "FR-17", endpoint: "POST /api/admin/coupons",
    severity: "High", spec: "FR-17, api_spec §6.4, SEC-01", detectedBy: "AI + Student-Extended",
    tcs: ["FR17-POST-TC19", "FR17-POST-TC20", "FR17-POST-TC21", "FR17-POST-TC30", "FR17-POST-TC32", "FR17-POST-TC38"],
    desc: "Trùng code trả 500 Internal Server Error rò rỉ SQLITE_CONSTRAINT (SEC-01) và thiếu chuẩn hóa trim/case-insensitive",
    rootCause: "server.js:469,477 (trả thẳng err.message mã 500, không trim().toUpperCase()), database.js:31 (UNIQUE phân biệt hoa/thường)",
  },
  {
    bugId: "BUG-FR17-06", issue: "#23", feature: "FR-17", endpoint: "DELETE /api/admin/coupons/:id",
    severity: "High", spec: "FR-17, api_spec §6.4, SEC-04/05", detectedBy: "AI + Student-Extended",
    tcs: [
      "FR17-DEL-TC06", "FR17-DEL-TC07", "FR17-DEL-TC08", "FR17-DEL-TC09", "FR17-DEL-TC10",
      "FR17-DEL-TC11", "FR17-DEL-TC20", "FR17-DEL-TC28", "FR17-DEL-TC29", "FR17-DEL-TC32",
      "FR17-DEL-TC37", "FR17-DEL-TC38", "FR17-DEL-TC39",
    ],
    desc: "DELETE /api/admin/coupons/:id bỏ qua this.changes === 0 và thiếu kiểm tra :id: trả 200 OK cho ID không tồn tại, Double-DELETE, 0/-1/abc/1.5/INT64_MAX+1/1e2/NaN/Infinity, mã code, SQLi & XSS",
    rootCause: "server.js:483-488 (không validate :id là số nguyên dương, không kiểm tra this.changes === 0)",
  },
  {
    bugId: "BUG-FR17-07", issue: "#24", feature: "FR-17", endpoint: "DELETE /api/admin/coupons/:id",
    severity: "High", spec: "FR-17, DB Integrity", detectedBy: "Student-Extended",
    tcs: ["FR17-DEL-TC36"],
    desc: "Xóa coupon đã được sử dụng để lại bản ghi mồ côi (Orphaned Records) trong bảng coupon_usage (usageCountByUser: expected=0, actual=2)",
    rootCause: "database.js:5-11,41-46 (tắt foreign_keys, thiếu ON DELETE CASCADE), server.js:484 (không dọn coupon_usage)",
  },
  {
    bugId: "BUG-FR17-08", issue: "#25", feature: "FR-17", endpoint: "POST /api/admin/coupons",
    severity: "Medium", spec: "SEC-01, REST Protocol", detectedBy: "Student-Extended",
    tcs: ["FR17-POST-TC40"],
    desc: "Malformed JSON hoặc Content-Type: text/plain trên POST /api/admin/coupons trả 400/500 kèm Express text/html Stack Trace",
    rootCause: "server.js:12 (thiếu JSON error middleware), server.js:458-465 (destructuring req.body khi undefined)",
  },
  {
    bugId: "BUG-FR17-09", issue: "#26", feature: "FR-17", endpoint: "GET / DELETE coupons",
    severity: "Low", spec: "SEC-01, SEC-07, REST Protocol", detectedBy: "Student-Extended",
    tcs: ["FR17-GET-TC40", "FR17-DEL-TC40"],
    desc: "Thiếu Security/Cache Headers (Cache-Control: no-store, X-Content-Type-Options: nosniff) và trả Express HTML 404 khi gọi PUT /api/coupons hoặc thiếu :id",
    rootCause: "server.js (thiếu middleware security/cache headers và catch-all JSON 404/405 handler)",
  },
];

// Build TC -> Bug list lookup
const tcToBugs = new Map();
for (const b of BUGS) {
  for (const tcId of b.tcs) {
    if (!tcToBugs.has(tcId)) tcToBugs.set(tcId, []);
    tcToBugs.get(tcId).push(`${b.bugId} (${b.issue})`);
  }
}

// ============================================================================
// 3. Helpers for summarizing inputs, expected results, and category normalization
// ============================================================================
function normalizeCategory(rawCat, tcId) {
  const numMatch = tcId.match(/TC(\d+)$/);
  const num = numMatch ? parseInt(numMatch[1], 10) : 0;
  if (num >= 36) return "Extended Cases (Student)";
  const s = String(rawCat || "").toLowerCase();
  if (s.includes("domain") || s.includes("bva") || s.includes("equivalence") || s.includes("partition")) {
    return "Domain Partitioning & BVA";
  }
  if (s.includes("state") || s.includes("transition")) {
    return "State Transitions";
  }
  if (s.includes("security")) {
    return "Security Testing";
  }
  if (s.includes("schema")) {
    return "Schema Validation";
  }
  return rawCat || "Other";
}

function isExtendedTc(tcId) {
  const m = tcId.match(/TC(\d+)$/);
  return m ? parseInt(m[1], 10) >= 36 : false;
}

function summarizeInput(tc) {
  const parts = [];
  if (tc.auth && tc.auth.mode) {
    parts.push(`Auth: ${tc.auth.mode}`);
  }
  if (tc.request) {
    if (tc.request.pathParam !== undefined) {
      parts.push(`:id=${JSON.stringify(tc.request.pathParam)}`);
    }
    if (tc.request.body !== undefined) {
      const bStr = typeof tc.request.body === "string" ? tc.request.body : JSON.stringify(tc.request.body);
      parts.push(`Body: ${bStr.length > 140 ? bStr.slice(0, 137) + "..." : bStr}`);
    } else if (tc.request.rawBody !== undefined) {
      const rStr = String(tc.request.rawBody);
      parts.push(`RawBody: ${rStr.length > 120 ? rStr.slice(0, 117) + "..." : rStr}`);
    } else if (Array.isArray(tc.request.steps)) {
      parts.push(`Multi-step (${tc.request.steps.length} requests)`);
    } else if (Array.isArray(tc.request.variants)) {
      parts.push(`Variants (${tc.request.variants.length} sub-cases)`);
    }
  }
  if (tc.dbSeed) {
    if (Array.isArray(tc.dbSeed)) {
      parts.push(`Seed: ${tc.dbSeed.length} DB records`);
    } else if (typeof tc.dbSeed === "object") {
      const keys = Object.keys(tc.dbSeed).filter((k) => tc.dbSeed[k] !== null && tc.dbSeed[k] !== undefined);
      if (keys.length > 0) parts.push(`Seed: ${keys.slice(0, 4).join(", ")}`);
    }
  }
  return parts.join(" | ") || "Standard seeded state";
}

function summarizeExpected(tc) {
  const exp = tc.expected || {};
  const parts = [];
  if (exp.status !== undefined) {
    parts.push(`HTTP ${Array.isArray(exp.status) ? exp.status.join("/") : exp.status}`);
  } else if (exp.statusCode !== undefined) {
    parts.push(`HTTP ${Array.isArray(exp.statusCode) ? exp.statusCode.join("/") : exp.statusCode}`);
  } else if (exp.acceptedStatuses) {
    parts.push(`HTTP ${exp.acceptedStatuses.join("/")}`);
  }
  if (exp.schema) parts.push(`Schema: ${exp.schema}`);
  if (exp.discountAmount !== undefined) parts.push(`discount=${exp.discountAmount}`);
  if (exp.finalAmount !== undefined) parts.push(`final=${exp.finalAmount}`);
  if (exp.errorContains) parts.push(`err~"${exp.errorContains}"`);
  if (exp.notes) parts.push(exp.notes.length > 110 ? exp.notes.slice(0, 107) + "..." : exp.notes);
  if (tc.dbPostCheck) {
    const dbStr = JSON.stringify(tc.dbPostCheck);
    parts.push(`DB: ${dbStr.length > 90 ? dbStr.slice(0, 87) + "..." : dbStr}`);
  }
  return parts.join(" | ") || "Per API specification";
}

function loadFeatureRows(featureKey) {
  if (featureKey === "FR-02") {
    const td = JSON.parse(fs.readFileSync(path.join(submissionDir, "tests/fr02/fr02-testdata.json"), "utf8"));
    const res = JSON.parse(fs.readFileSync(path.join(submissionDir, "tests/fr02/results/fr02-testcases-results.json"), "utf8"));
    const resMap = new Map(res.testCases.map((r) => [r.tcId, r]));

    const rows = td.testCases.map((tc) => {
      const r = resMap.get(tc.id) || {};
      const ext = isExtendedTc(tc.id);
      const rev = FR02_AUDIT_REVISIONS[tc.id];
      const auditStatus = ext ? "N/A (Extended)" : rev ? rev.status : "VALID";
      const auditNote = ext
        ? EXTENDED_WHY_AI_MISSED[tc.id] || ""
        : rev
          ? rev.note
          : "VALID — Đúng đặc tả FR-02 & api_specification.md §1.2, cô lập dữ liệu và có assertion đầy đủ.";
      const aTotal = r.assertions ? r.assertions.total : 0;
      const aPass = r.assertions ? r.assertions.passed : 0;
      const bugs = tcToBugs.get(tc.id) || [];
      const failText = (r.failureReasons || []).join("; ");
      const actualBug =
        r.overallStatus === "FAIL"
          ? `${bugs.length ? `[${bugs.join(", ")}] ` : ""}${failText}`
          : "OK — Passed all assertions & DB checks";

      return {
        tcId: tc.id,
        feature: "FR-02",
        endpoint: "POST /api/login",
        category: normalizeCategory(tc.category || tc.technique, tc.id),
        source: ext ? "Student-Extended" : "AI-Generated",
        title: tc.title || r.title || "",
        reqRef: Array.isArray(tc.requirementRef) ? tc.requirementRef.join(", ") : tc.requirementRef || "FR-02",
        inputSummary: summarizeInput(tc),
        expectedSummary: summarizeExpected(tc),
        auditStatus,
        auditNote,
        httpStatuses: (r.httpStatuses || []).join(", "),
        assertionsStr: `${aPass}/${aTotal}`,
        assertionsPassed: aPass,
        assertionsTotal: aTotal,
        apiStatus: r.apiStatus || "N/A",
        dbStatus: r.dbStatus || "N/A",
        overallStatus: r.overallStatus || "N/A",
        actualBug,
      };
    });

    return {
      rows,
      newmanStats: {
        requestsTotal: res.summary.requestsTotal,
        requestsWithStudentId: res.summary.requestsWithStudentIdHeader,
        assertionsTotal: res.summary.assertionsTotal,
        assertionsPassed: res.summary.assertionsPassed,
        assertionsFailed: res.summary.assertionsFailed,
      },
    };
  }

  if (featureKey === "FR-09") {
    const td = JSON.parse(fs.readFileSync(path.join(submissionDir, "tests/fr09/fr09-testdata.json"), "utf8"));
    const res = JSON.parse(fs.readFileSync(path.join(submissionDir, "tests/fr09/results/fr09-testcases-results.json"), "utf8"));
    const resMap = new Map(res.testCases.map((r) => [r.id, r]));

    const rows = td.testCases.map((tc) => {
      const r = resMap.get(tc.id) || {};
      const ext = isExtendedTc(tc.id);
      const auditStatus = ext ? "N/A (Extended)" : "VALID";
      const auditNote = ext
        ? EXTENDED_WHY_AI_MISSED[tc.id] || ""
        : "VALID — Đúng đặc tả FR-09 (C1–C5), công thức giảm giá, bảo mật & JSON Schema.";
      const aTotal = r.apiAssertions ? r.apiAssertions.total : 0;
      const aPass = r.apiAssertions ? r.apiAssertions.passed : 0;
      const bugs = tcToBugs.get(tc.id) || [];
      const failText = (r.failureReasons || []).join("; ");
      const actualBug =
        r.overallStatus === "FAIL"
          ? `${bugs.length ? `[${bugs.join(", ")}] ` : ""}${failText}`
          : "OK — Passed all assertions & DB checks";

      return {
        tcId: tc.id,
        feature: "FR-09",
        endpoint: tc.endpoint || r.endpoint || "",
        category: normalizeCategory(tc.category || tc.technique, tc.id),
        source: ext ? "Student-Extended" : "AI-Generated",
        title: tc.title || r.title || "",
        reqRef: Array.isArray(tc.requirementRef) ? tc.requirementRef.join(", ") : tc.requirementRef || "FR-09",
        inputSummary: summarizeInput(tc),
        expectedSummary: summarizeExpected(tc),
        auditStatus,
        auditNote,
        httpStatuses: (r.httpStatuses || []).join(", "),
        assertionsStr: `${aPass}/${aTotal}`,
        assertionsPassed: aPass,
        assertionsTotal: aTotal,
        apiStatus: r.apiStatus || "N/A",
        dbStatus: r.dbStatus || "N/A",
        overallStatus: r.overallStatus || "N/A",
        actualBug,
      };
    });

    return {
      rows,
      newmanStats: res.newmanStats,
    };
  }

  if (featureKey === "FR-17") {
    const td = JSON.parse(fs.readFileSync(path.join(submissionDir, "tests/fr17/fr17-testdata.json"), "utf8"));
    const res = JSON.parse(fs.readFileSync(path.join(submissionDir, "tests/fr17/results/fr17-testcases-results.json"), "utf8"));
    const resMap = new Map(res.testCases.map((r) => [r.id, r]));

    const rows = td.testCases.map((tc) => {
      const r = resMap.get(tc.id) || {};
      const ext = isExtendedTc(tc.id);
      const auditStatus = ext ? "N/A (Extended)" : "VALID";
      const auditNote = ext
        ? EXTENDED_WHY_AI_MISSED[tc.id] || ""
        : "VALID — Đúng đặc tả FR-17, FR-12 (Admin), SEC-01..07 & JSON Schema.";
      const aTotal = r.apiAssertions ? r.apiAssertions.total : 0;
      const aPass = r.apiAssertions ? r.apiAssertions.passed : 0;
      const bugs = tcToBugs.get(tc.id) || [];
      const failText = (r.failureReasons || []).join("; ");
      const actualBug =
        r.overallStatus === "FAIL"
          ? `${bugs.length ? `[${bugs.join(", ")}] ` : ""}${failText}`
          : "OK — Passed all assertions & DB checks";

      return {
        tcId: tc.id,
        feature: "FR-17",
        endpoint: tc.endpoint || r.endpoint || `${tc.method} ${tc.path}`,
        category: normalizeCategory(tc.category || tc.technique, tc.id),
        source: ext ? "Student-Extended" : "AI-Generated",
        title: tc.title || r.title || "",
        reqRef: Array.isArray(tc.requirementRef) ? tc.requirementRef.join(", ") : tc.requirementRef || "FR-17",
        inputSummary: summarizeInput(tc),
        expectedSummary: summarizeExpected(tc),
        auditStatus,
        auditNote,
        httpStatuses: (r.httpStatuses || []).join(", "),
        assertionsStr: `${aPass}/${aTotal}`,
        assertionsPassed: aPass,
        assertionsTotal: aTotal,
        apiStatus: r.apiStatus || "N/A",
        dbStatus: r.dbStatus || "N/A",
        overallStatus: r.overallStatus || "N/A",
        actualBug,
      };
    });

    return {
      rows,
      newmanStats: res.newmanStats,
    };
  }

  throw new Error(`Unknown feature: ${featureKey}`);
}

// ============================================================================
// 4. Styling helpers
// ============================================================================
const COLORS = {
  navy: "FF1E3A5F",
  slateHeader: "FF2C4D75",
  subHeader: "FFE8EEF5",
  totalBg: "FFD9E2EC",
  passFill: "FFD4EDDA",
  passText: "FF155724",
  failFill: "FFF8D7DA",
  failText: "FF721C24",
  warnFill: "FFFFF3CD",
  warnText: "FF856404",
  infoFill: "FFD1ECF1",
  infoText: "FF0C5460",
  zebra: "FFF9FAFB",
  border: "FFD0D7DE",
};

const thinBorder = {
  top: { style: "thin", color: { argb: COLORS.border } },
  left: { style: "thin", color: { argb: COLORS.border } },
  bottom: { style: "thin", color: { argb: COLORS.border } },
  right: { style: "thin", color: { argb: COLORS.border } },
};

function styleHeaderRow(row, bgArgb = COLORS.navy) {
  row.height = 28;
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10, name: "Calibri" };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bgArgb } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = thinBorder;
  });
}

function styleStatusCell(cell, val) {
  const v = String(val || "").toUpperCase();
  if (v === "PASS" || v === "VALID") {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.passFill } };
    cell.font = { bold: true, color: { argb: COLORS.passText }, size: 10, name: "Calibri" };
  } else if (v === "FAIL" || v === "CRITICAL") {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.failFill } };
    cell.font = { bold: true, color: { argb: COLORS.failText }, size: 10, name: "Calibri" };
  } else if (v.includes("INCOMPLETE") || v === "HIGH" || v === "MEDIUM") {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.warnFill } };
    cell.font = { bold: true, color: { argb: COLORS.warnText }, size: 10, name: "Calibri" };
  } else if (v.includes("EXTENDED") || v === "LOW") {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.infoFill } };
    cell.font = { bold: true, color: { argb: COLORS.infoText }, size: 10, name: "Calibri" };
  }
}

function populateTcSheet(wb, sheetName, rows) {
  const ws = wb.addWorksheet(sheetName, { views: [{ state: "frozen", ySplit: 1 }] });

  ws.columns = [
    { header: "TC ID", key: "tcId", width: 15 },
    { header: "Feature", key: "feature", width: 9 },
    { header: "Endpoint", key: "endpoint", width: 26 },
    { header: "Category / Technique", key: "category", width: 25 },
    { header: "Source", key: "source", width: 16 },
    { header: "Title / Scenario", key: "title", width: 40 },
    { header: "Requirement Ref", key: "reqRef", width: 18 },
    { header: "Precondition / Input Summary", key: "inputSummary", width: 38 },
    { header: "Expected Result", key: "expectedSummary", width: 36 },
    { header: "Audit Status", key: "auditStatus", width: 18 },
    { header: "Audit Notes / Revision / Why AI Missed", key: "auditNote", width: 46 },
    { header: "HTTP Status(es)", key: "httpStatuses", width: 14 },
    { header: "Assertions (Pass/Total)", key: "assertionsStr", width: 15 },
    { header: "API Status", key: "apiStatus", width: 11 },
    { header: "DB Status", key: "dbStatus", width: 11 },
    { header: "Overall Status", key: "overallStatus", width: 13 },
    { header: "Actual Failure Reason & Linked Bug (GitHub Issue)", key: "actualBug", width: 48 },
  ];

  styleHeaderRow(ws.getRow(1));

  rows.forEach((r, idx) => {
    const row = ws.addRow(r);
    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.font = { size: 10, name: "Calibri" };
      cell.border = thinBorder;
      const centerCols = [1, 2, 5, 10, 12, 13, 14, 15, 16];
      cell.alignment = {
        vertical: "top",
        horizontal: centerCols.includes(colNumber) ? "center" : "left",
        wrapText: true,
      };
      if (idx % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.zebra } };
      }
    });

    styleStatusCell(row.getCell(5), r.source);
    styleStatusCell(row.getCell(10), r.auditStatus);
    styleStatusCell(row.getCell(14), r.apiStatus);
    if (r.dbStatus !== "N/A") styleStatusCell(row.getCell(15), r.dbStatus);
    styleStatusCell(row.getCell(16), r.overallStatus);
  });

  ws.autoFilter = {
    from: "A1",
    to: `Q${rows.length + 1}`,
  };

  return ws;
}

// ============================================================================
// 5. Main build
// ============================================================================
async function main() {
  const fr02 = loadFeatureRows("FR-02");
  const fr09 = loadFeatureRows("FR-09");
  const fr17 = loadFeatureRows("FR-17");

  const wb = new ExcelJS.Workbook();
  wb.creator = "Le Nguyen Quoc Thai (23120352)";
  wb.created = new Date();

  // ---- Sheet 1: Test Summary ----
  const wsSum = wb.addWorksheet("Test Summary");
  wsSum.views = [{ showGridLines: true }];

  // Title banner
  wsSum.mergeCells("A1:U1");
  const titleCell = wsSum.getCell("A1");
  titleCell.value = "HW06-AI — EShop SUT API Testing: Test Summary, Human Audit & Execution Report";
  titleCell.font = { bold: true, size: 14, color: { argb: "FFFFFFFF" }, name: "Calibri" };
  titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.navy } };
  titleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  wsSum.getRow(1).height = 32;

  // Metadata rows
  const metaRows = [
    ["Student Name & ID:", "Le Nguyen Quoc Thai — 23120352", "Execution Tool:", "Postman + Newman v6.2.3 (cli, json, htmlextra)", "Anti-AI-Cheat Header:", "X-Student-Id: 23120352 (100% requests)"],
    ["SUT Repository:", "https://github.com/ttbhanh/eshop-sut", "Submission Repo:", "https://github.com/quocthaiLN/software-testing-hw06", "Execution Host:", "http://localhost:3000 (SQLite isolated)"],
  ];
  metaRows.forEach((m, i) => {
    const rowNum = 2 + i;
    const row = wsSum.getRow(rowNum);
    row.height = 20;
    wsSum.mergeCells(`B${rowNum}:D${rowNum}`);
    wsSum.mergeCells(`F${rowNum}:J${rowNum}`);
    wsSum.mergeCells(`L${rowNum}:U${rowNum}`);
    row.getCell("A").value = m[0];
    row.getCell("B").value = m[1];
    row.getCell("E").value = m[2];
    row.getCell("F").value = m[3];
    row.getCell("K").value = m[4];
    row.getCell("L").value = m[5];
    ["A", "E", "K"].forEach((col) => {
      row.getCell(col).font = { bold: true, size: 10, name: "Calibri" };
      row.getCell(col).fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.subHeader } };
    });
    ["B", "F", "L"].forEach((col) => {
      row.getCell(col).font = { size: 10, name: "Calibri" };
    });
  });

  // ---- Table 1: Overall Summary by Feature / Endpoint ----
  wsSum.mergeCells("A5:U5");
  const sec1 = wsSum.getCell("A5");
  sec1.value = "1. Overall Test Cases, Audit & Newman Execution Summary (by Feature & Endpoint)";
  sec1.font = { bold: true, size: 11, color: { argb: COLORS.navy }, name: "Calibri" };
  wsSum.getRow(5).height = 24;

  const t1Headers = [
    "Pool", "Feature", "Endpoint",
    "AI Gen", "Audit VALID", "Audit INCOMPLETE (Fixed)", "Audit INVALID", "Student Ext", "Total TCs",
    "Newman Reqs", "Assert Total", "Assert PASS", "Assert FAIL",
    "API PASS", "API FAIL", "DB Checked", "DB PASS", "DB FAIL",
    "Overall PASS", "Overall FAIL", "Pass Rate",
  ];
  const t1HeaderRow = wsSum.getRow(6);
  t1Headers.forEach((h, i) => (t1HeaderRow.getCell(i + 1).value = h));
  styleHeaderRow(t1HeaderRow, COLORS.slateHeader);

  // Per-endpoint Newman request & assertion stats computed from testcases-results.json
  const calcAssertions = (list) => {
    let total = 0, passed = 0;
    for (const r of list) {
      total += r.assertionsTotal;
      passed += r.assertionsPassed;
    }
    return { total, passed, failed: total - passed };
  };

  const fr09AcRows = fr09.rows.filter((r) => r.endpoint === "POST /api/apply-coupon");
  const fr09CuRows = fr09.rows.filter((r) => r.endpoint === "POST /api/coupon-usage");
  const fr17GetRows = fr17.rows.filter((r) => r.endpoint === "GET /api/coupons");
  const fr17PostRows = fr17.rows.filter((r) => r.endpoint === "POST /api/admin/coupons");
  const fr17DelRows = fr17.rows.filter((r) => r.endpoint === "DELETE /api/admin/coupons/:id");

  // Exact request counts per endpoint from results JSON
  const fr09ResJson = JSON.parse(fs.readFileSync(path.join(submissionDir, "tests/fr09/results/fr09-testcases-results.json"), "utf8"));
  const fr17ResJson = JSON.parse(fs.readFileSync(path.join(submissionDir, "tests/fr17/results/fr17-testcases-results.json"), "utf8"));
  const sumReqs = (tcs, ep) => tcs.filter((t) => t.endpoint === ep).reduce((acc, t) => acc + (t.requestCount || 0), 0);

  const endpointSpecs = [
    {
      pool: "Pool A", feature: "FR-02", endpoint: "POST /api/login",
      sheet: "'FR-02 Test Cases'", epFilter: null,
      reqs: fr02.newmanStats.requestsTotal,
      asserts: calcAssertions(fr02.rows),
    },
    {
      pool: "Pool B", feature: "FR-09", endpoint: "POST /api/apply-coupon",
      sheet: "'FR-09 Test Cases'", epFilter: "POST /api/apply-coupon",
      reqs: sumReqs(fr09ResJson.testCases, "POST /api/apply-coupon"),
      asserts: calcAssertions(fr09AcRows),
    },
    {
      pool: "Pool B", feature: "FR-09", endpoint: "POST /api/coupon-usage",
      sheet: "'FR-09 Test Cases'", epFilter: "POST /api/coupon-usage",
      reqs: sumReqs(fr09ResJson.testCases, "POST /api/coupon-usage"),
      asserts: calcAssertions(fr09CuRows),
    },
    {
      pool: "Pool C", feature: "FR-17", endpoint: "GET /api/coupons",
      sheet: "'FR-17 Test Cases'", epFilter: "GET /api/coupons",
      reqs: sumReqs(fr17ResJson.testCases, "GET /api/coupons"),
      asserts: calcAssertions(fr17GetRows),
    },
    {
      pool: "Pool C", feature: "FR-17", endpoint: "POST /api/admin/coupons",
      sheet: "'FR-17 Test Cases'", epFilter: "POST /api/admin/coupons",
      reqs: sumReqs(fr17ResJson.testCases, "POST /api/admin/coupons"),
      asserts: calcAssertions(fr17PostRows),
    },
    {
      pool: "Pool C", feature: "FR-17", endpoint: "DELETE /api/admin/coupons/:id",
      sheet: "'FR-17 Test Cases'", epFilter: "DELETE /api/admin/coupons/:id",
      reqs: sumReqs(fr17ResJson.testCases, "DELETE /api/admin/coupons/:id"),
      asserts: calcAssertions(fr17DelRows),
    },
  ];

  // Note: FR-09 has 4 extra concurrent sub-requests inside pm.sendRequest in FR09-CU-TC36 (93 total vs 89 items).
  // Adjust coupon-usage request count if sumReqs < total so TOTAL matches exact Newman requests.
  const fr09ReqSum = endpointSpecs[1].reqs + endpointSpecs[2].reqs;
  if (fr09.newmanStats.requestsTotal > fr09ReqSum) {
    endpointSpecs[2].reqs += fr09.newmanStats.requestsTotal - fr09ReqSum;
  }

  endpointSpecs.forEach((ep, idx) => {
    const rNum = 7 + idx;
    const row = wsSum.getRow(rNum);
    const sh = ep.sheet;
    const cIf = (col, val) =>
      ep.epFilter
        ? `COUNTIFS(${sh}!$C$2:$C$500,"${ep.epFilter}",${sh}!$${col}$2:$${col}$500,"${val}")`
        : `COUNTIF(${sh}!$${col}$2:$${col}$500,"${val}")`;

    row.getCell(1).value = ep.pool;
    row.getCell(2).value = ep.feature;
    row.getCell(3).value = ep.endpoint;
    row.getCell(4).value = { formula: cIf("E", "AI-Generated") };
    row.getCell(5).value = { formula: cIf("J", "VALID") };
    row.getCell(6).value = { formula: cIf("J", "INCOMPLETE (Fixed)") };
    row.getCell(7).value = { formula: cIf("J", "INVALID") };
    row.getCell(8).value = { formula: cIf("E", "Student-Extended") };
    row.getCell(9).value = { formula: `D${rNum}+H${rNum}` };
    row.getCell(10).value = ep.reqs;
    row.getCell(11).value = ep.asserts.total;
    row.getCell(12).value = ep.asserts.passed;
    row.getCell(13).value = ep.asserts.failed;
    row.getCell(14).value = { formula: cIf("N", "PASS") };
    row.getCell(15).value = { formula: cIf("N", "FAIL") };
    row.getCell(16).value = { formula: `Q${rNum}+R${rNum}` };
    row.getCell(17).value = { formula: cIf("O", "PASS") };
    row.getCell(18).value = { formula: cIf("O", "FAIL") };
    row.getCell(19).value = { formula: cIf("P", "PASS") };
    row.getCell(20).value = { formula: cIf("P", "FAIL") };
    row.getCell(21).value = { formula: `IF(I${rNum}=0,0,S${rNum}/I${rNum})` };
    row.getCell(21).numFmt = "0.0%";

    row.height = 21;
    row.eachCell((cell, col) => {
      cell.font = { size: 10, name: "Calibri", bold: col <= 3 || col === 9 || col === 19 || col === 20 };
      cell.border = thinBorder;
      cell.alignment = { vertical: "middle", horizontal: col === 3 ? "left" : "center" };
      if (idx % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.zebra } };
      }
    });
  });

  // Total Row (row 13)
  const totRow = wsSum.getRow(13);
  totRow.height = 24;
  totRow.getCell(1).value = "TOTAL";
  totRow.getCell(2).value = "3 APIs";
  totRow.getCell(3).value = "6 Endpoints (Pool A, B, C)";
  for (let c = 4; c <= 20; c++) {
    const colLetter = wsSum.getColumn(c).letter;
    totRow.getCell(c).value = { formula: `SUM(${colLetter}7:${colLetter}12)` };
  }
  totRow.getCell(21).value = { formula: "IF(I13=0,0,S13/I13)" };
  totRow.getCell(21).numFmt = "0.0%";
  totRow.eachCell((cell, col) => {
    cell.font = { bold: true, size: 10, name: "Calibri", color: { argb: COLORS.navy } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.totalBg } };
    cell.border = thinBorder;
    cell.alignment = { vertical: "middle", horizontal: col === 3 ? "left" : "center" };
  });

  // ---- Table 2: Breakdown by Testing Technique ----
  wsSum.mergeCells("A15:H15");
  const sec2 = wsSum.getCell("A15");
  sec2.value = "2. Test Cases Breakdown by Testing Technique";
  sec2.font = { bold: true, size: 11, color: { argb: COLORS.navy }, name: "Calibri" };
  wsSum.getRow(15).height = 24;

  const t2HeaderRow = wsSum.getRow(16);
  ["Testing Technique", "FR-02", "FR-09", "FR-17", "Total TCs", "% Share", "Overall PASS", "Overall FAIL"].forEach(
    (h, i) => (t2HeaderRow.getCell(i + 1).value = h)
  );
  styleHeaderRow(t2HeaderRow, COLORS.slateHeader);

  const techniques = [
    "Domain Partitioning & BVA",
    "State Transitions",
    "Security Testing",
    "Schema Validation",
    "Extended Cases (Student)",
  ];
  techniques.forEach((tech, idx) => {
    const rNum = 17 + idx;
    const row = wsSum.getRow(rNum);
    row.height = 20;
    row.getCell(1).value = tech;
    row.getCell(2).value = { formula: `COUNTIF('FR-02 Test Cases'!$D$2:$D$500,"${tech}")` };
    row.getCell(3).value = { formula: `COUNTIF('FR-09 Test Cases'!$D$2:$D$500,"${tech}")` };
    row.getCell(4).value = { formula: `COUNTIF('FR-17 Test Cases'!$D$2:$D$500,"${tech}")` };
    row.getCell(5).value = { formula: `SUM(B${rNum}:D${rNum})` };
    row.getCell(6).value = { formula: `E${rNum}/$E$22` };
    row.getCell(6).numFmt = "0.0%";
    row.getCell(7).value = {
      formula:
        `COUNTIFS('FR-02 Test Cases'!$D$2:$D$500,"${tech}",'FR-02 Test Cases'!$P$2:$P$500,"PASS")+` +
        `COUNTIFS('FR-09 Test Cases'!$D$2:$D$500,"${tech}",'FR-09 Test Cases'!$P$2:$P$500,"PASS")+` +
        `COUNTIFS('FR-17 Test Cases'!$D$2:$D$500,"${tech}",'FR-17 Test Cases'!$P$2:$P$500,"PASS")`,
    };
    row.getCell(8).value = {
      formula:
        `COUNTIFS('FR-02 Test Cases'!$D$2:$D$500,"${tech}",'FR-02 Test Cases'!$P$2:$P$500,"FAIL")+` +
        `COUNTIFS('FR-09 Test Cases'!$D$2:$D$500,"${tech}",'FR-09 Test Cases'!$P$2:$P$500,"FAIL")+` +
        `COUNTIFS('FR-17 Test Cases'!$D$2:$D$500,"${tech}",'FR-17 Test Cases'!$P$2:$P$500,"FAIL")`,
    };
    row.eachCell((cell, col) => {
      cell.font = { size: 10, name: "Calibri", bold: col === 1 || col === 5 };
      cell.border = thinBorder;
      cell.alignment = { vertical: "middle", horizontal: col === 1 ? "left" : "center" };
    });
  });

  const t2Tot = wsSum.getRow(22);
  t2Tot.height = 22;
  t2Tot.getCell(1).value = "TOTAL";
  ["B", "C", "D", "E", "G", "H"].forEach((col) => {
    t2Tot.getCell(col).value = { formula: `SUM(${col}17:${col}21)` };
  });
  t2Tot.getCell("F").value = { formula: "SUM(F17:F21)" };
  t2Tot.getCell("F").numFmt = "0.0%";
  t2Tot.eachCell((cell, col) => {
    cell.font = { bold: true, size: 10, name: "Calibri", color: { argb: COLORS.navy } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.totalBg } };
    cell.border = thinBorder;
    cell.alignment = { vertical: "middle", horizontal: col === 1 ? "left" : "center" };
  });

  // ---- Table 3: Real SUT Bugs Summary (GitHub Issues #1-#26) ----
  wsSum.mergeCells("J15:U15");
  const sec3 = wsSum.getCell("J15");
  sec3.value = "3. Real SUT Defects Summary (26 GitHub Issues: #1–#26)";
  sec3.font = { bold: true, size: 11, color: { argb: COLORS.navy }, name: "Calibri" };

  const t3HeaderRow = wsSum.getRow(16);
  const t3Cols = ["Feature", "Total Bugs", "Critical", "High", "Medium", "Low", "AI + Audit", "AI + Extended", "Student-Ext Only", "GitHub Issues"];
  t3Cols.forEach((h, i) => {
    const cell = t3HeaderRow.getCell(10 + i);
    cell.value = h;
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10, name: "Calibri" };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.slateHeader } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = thinBorder;
  });

  const bugFeatures = [
    { f: "FR-02", issues: "#1 – #6" },
    { f: "FR-09", issues: "#7 – #17" },
    { f: "FR-17", issues: "#18 – #26" },
  ];
  bugFeatures.forEach((bf, idx) => {
    const rNum = 17 + idx;
    const row = wsSum.getRow(rNum);
    row.getCell(10).value = bf.f;
    row.getCell(11).value = { formula: `COUNTIF('Bug Summary'!$C$2:$C$50,"${bf.f}")` };
    row.getCell(12).value = { formula: `COUNTIFS('Bug Summary'!$C$2:$C$50,"${bf.f}",'Bug Summary'!$E$2:$E$50,"Critical")` };
    row.getCell(13).value = { formula: `COUNTIFS('Bug Summary'!$C$2:$C$50,"${bf.f}",'Bug Summary'!$E$2:$E$50,"High")` };
    row.getCell(14).value = { formula: `COUNTIFS('Bug Summary'!$C$2:$C$50,"${bf.f}",'Bug Summary'!$E$2:$E$50,"Medium")` };
    row.getCell(15).value = { formula: `COUNTIFS('Bug Summary'!$C$2:$C$50,"${bf.f}",'Bug Summary'!$E$2:$E$50,"Low")` };
    row.getCell(16).value = { formula: `COUNTIFS('Bug Summary'!$C$2:$C$50,"${bf.f}",'Bug Summary'!$G$2:$G$50,"AI + Audit")` };
    row.getCell(17).value = { formula: `COUNTIFS('Bug Summary'!$C$2:$C$50,"${bf.f}",'Bug Summary'!$G$2:$G$50,"AI + Student-Extended")` };
    row.getCell(18).value = { formula: `COUNTIFS('Bug Summary'!$C$2:$C$50,"${bf.f}",'Bug Summary'!$G$2:$G$50,"Student-Extended")` };
    row.getCell(19).value = bf.issues;

    for (let c = 10; c <= 19; c++) {
      const cell = row.getCell(c);
      cell.font = { size: 10, name: "Calibri", bold: c === 10 || c === 11 };
      cell.border = thinBorder;
      cell.alignment = { vertical: "middle", horizontal: "center" };
    }
  });

  const t3Tot = wsSum.getRow(20);
  t3Tot.getCell(10).value = "TOTAL";
  for (let c = 11; c <= 18; c++) {
    const colL = wsSum.getColumn(c).letter;
    t3Tot.getCell(c).value = { formula: `SUM(${colL}17:${colL}19)` };
  }
  t3Tot.getCell(19).value = "#1 – #26";
  for (let c = 10; c <= 19; c++) {
    const cell = t3Tot.getCell(c);
    cell.font = { bold: true, size: 10, name: "Calibri", color: { argb: COLORS.navy } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.totalBg } };
    cell.border = thinBorder;
    cell.alignment = { vertical: "middle", horizontal: "center" };
  }

  // Column widths for Test Summary
  const sumWidths = [16, 10, 29, 10, 12, 16, 12, 12, 11, 13, 12, 12, 12, 11, 11, 12, 11, 11, 13, 13, 11];
  sumWidths.forEach((w, i) => (wsSum.getColumn(i + 1).width = w));

  // ---- Sheets 2, 3, 4: Per-Feature Test Cases ----
  populateTcSheet(wb, "FR-02 Test Cases", fr02.rows);
  populateTcSheet(wb, "FR-09 Test Cases", fr09.rows);
  populateTcSheet(wb, "FR-17 Test Cases", fr17.rows);

  // ---- Sheet 5: Bug Summary ----
  const wsBug = wb.addWorksheet("Bug Summary", { views: [{ state: "frozen", ySplit: 1 }] });
  wsBug.columns = [
    { header: "Bug ID", key: "bugId", width: 15 },
    { header: "GitHub Issue", key: "issue", width: 13 },
    { header: "Feature", key: "feature", width: 10 },
    { header: "Endpoint(s)", key: "endpoint", width: 28 },
    { header: "Severity", key: "severity", width: 11 },
    { header: "Violated Spec", key: "spec", width: 24 },
    { header: "Detected By", key: "detectedBy", width: 21 },
    { header: "Failing TC Count", key: "tcCount", width: 15 },
    { header: "Failing TC IDs", key: "tcList", width: 38 },
    { header: "Bug Description", key: "desc", width: 52 },
    { header: "Root Cause (eshop-sut/backend/)", key: "rootCause", width: 46 },
    { header: "GitHub Issue URL", key: "url", width: 48 },
  ];
  styleHeaderRow(wsBug.getRow(1));

  BUGS.forEach((b, idx) => {
    const issueNum = b.issue.replace("#", "");
    const url = `https://github.com/quocthaiLN/software-testing-hw06/issues/${issueNum}`;
    const row = wsBug.addRow({
      bugId: b.bugId,
      issue: b.issue,
      feature: b.feature,
      endpoint: b.endpoint,
      severity: b.severity,
      spec: b.spec,
      detectedBy: b.detectedBy,
      tcCount: b.tcs.length,
      tcList: b.tcs.join(", "),
      desc: b.desc,
      rootCause: b.rootCause,
      url,
    });
    row.eachCell((cell, col) => {
      cell.font = { size: 10, name: "Calibri", bold: col === 1 || col === 2 };
      cell.border = thinBorder;
      cell.alignment = {
        vertical: "top",
        horizontal: [1, 2, 3, 5, 7, 8].includes(col) ? "center" : "left",
        wrapText: true,
      };
      if (idx % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLORS.zebra } };
      }
    });
    styleStatusCell(row.getCell(5), b.severity);
    if (b.detectedBy.includes("Student-Extended")) {
      styleStatusCell(row.getCell(7), "EXTENDED");
    }
    row.getCell(12).value = { text: url, hyperlink: url };
    row.getCell(12).font = { size: 10, name: "Calibri", color: { argb: "FF0563C1" }, underline: true };
  });

  wsBug.autoFilter = { from: "A1", to: `L${BUGS.length + 1}` };

  await wb.xlsx.writeFile(outPath);

  // Print verification summary
  const allRows = [...fr02.rows, ...fr09.rows, ...fr17.rows];
  const passAll = allRows.filter((r) => r.overallStatus === "PASS").length;
  const failAll = allRows.filter((r) => r.overallStatus === "FAIL").length;
  console.log(`Excel workbook generated: ${outPath}`);
  console.log(`Total TCs: ${allRows.length} (FR-02: ${fr02.rows.length}, FR-09: ${fr09.rows.length}, FR-17: ${fr17.rows.length})`);
  console.log(`Overall: ${passAll} PASS / ${failAll} FAIL | Bugs: ${BUGS.length}`);
}

main().catch((err) => {
  console.error("[ERROR]", err);
  process.exit(1);
});
