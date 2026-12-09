"""
AI-Driven API Test Generator — Architecture Pseudocode (ID 20, Bloom-AI G9.5 Create)
Student : Le Nguyen Quoc Thai (23120352)
Diagram : submission/evidences/AI-driven API Test Generator.png

Implements the 5-stage Human-in-the-Loop AI API Testing pipeline:
  Stage 1: Build Context from API Specification & Use Cases
  Stage 2: Generate Isolated, Data-Driven Test Cases across 4 Testing Dimensions + DB Seed Script
  Stage 3: Human-in-the-Loop Review (Audit VALID/INCOMPLETE/INVALID + Extend Edge Cases)
  Stage 4: Synthesize Executable Postman Collection, Environment & Pre/Post Scripts
  Stage 5: Execute via Postman/Newman + DB Verify/Cleanup + Aggregate Bug Reports
"""

from dataclasses import dataclass, field
from typing import Any, Dict, List, Literal, Tuple


# ============================================================================
# Data Models
# ============================================================================
@dataclass
class ApiContext:
    target_endpoint: str                 # e.g., "POST /api/login"
    use_cases: Dict[str, Any]            # main/alt flows, preconditions, business rules
    api_spec: Dict[str, Any]             # headers, request body, status codes, side effects
    security_rules: List[str]            # e.g., SEC-01..SEC-07, RBAC rules
    db_schema: Dict[str, Any]            # tables, constraints, protected default records
    student_id: str = "23120352"


@dataclass
class TestCase:
    tc_id: str
    technique: Literal[
        "Domain Partitioning & BVA",
        "State Transitions",
        "Security Testing",
        "Schema Validation",
        "Student-Extended",
    ]
    title: str
    db_seed: Dict[str, Any]              # isolated data seeded directly into DB (no HTTP chaining)
    request: Dict[str, Any]              # method, path, headers, auth_mode, payload
    expected: Dict[str, Any]             # status_code, json_schema, business_assertions
    db_post_check: Dict[str, Any]        # expected DB state after execution
    audit_status: Literal["PENDING", "VALID", "INCOMPLETE", "INVALID", "EXTENDED"] = "PENDING"
    audit_notes: str = ""


@dataclass
class ExecutionBundle:
    collection_json: Dict[str, Any]      # Postman Collection v2.1.0 (nested folders + scripts)
    environment_json: Dict[str, Any]     # Postman Environment (baseUrl, studentId, dynamic IDs)
    db_manager_script: str               # seed / verify / cleanup script talking directly to DB


# ============================================================================
# Stage 1: Cung cấp Context cho AI (Context Ingestion)
# ============================================================================
def stage1_build_context(
    target_endpoint: str,
    use_case_doc: str,
    api_spec_doc: str,
    db_schema_doc: str,
    student_id: str,
) -> ApiContext:
    """Parse API specification, use cases (main/alt flows, preconditions, constraints),
    headers, body, status codes, and DB side effects into a structured context object."""
    parsed_use_cases = parse_use_cases(use_case_doc, target_endpoint)
    parsed_spec = parse_api_spec(api_spec_doc, target_endpoint)
    parsed_schema = parse_db_schema(db_schema_doc)

    return ApiContext(
        target_endpoint=target_endpoint,
        use_cases=parsed_use_cases,
        api_spec=parsed_spec,
        security_rules=extract_security_rules(use_case_doc, api_spec_doc),
        db_schema=parsed_schema,
        student_id=student_id,
    )


# ============================================================================
# Stage 2: Sinh Testcase bằng AI (4-Dimension Generation + Isolated DB Data)
# ============================================================================
def stage2_generate_testcases_with_ai(
    ctx: ApiContext,
    llm_client: Any,
    min_cases_per_api: int = 35,
) -> Tuple[List[TestCase], str]:
    """Guide AI step-by-step across 4 formal testing techniques instead of a single generic prompt.
    Enforces data-driven isolation: every TC seeds its own DB state, executes independently,
    and cleans up afterward without chaining setup HTTP requests."""
    dimensions = [
        ("Domain Partitioning & BVA", "Valid/invalid equivalence classes, min/max/null/type boundaries"),
        ("State Transitions", "Finite state machine transitions, counters, expiry, CRUD lifecycle"),
        ("Security Testing", "AuthN/AuthZ, JWT tampering, RBAC, IDOR, SQLi/XSS, SEC-01..SEC-07"),
        ("Schema Validation", "Strict JSON Schema Draft-07 contracts for 2xx and 4xx/5xx responses"),
    ]

    generated_cases: List[TestCase] = []
    for technique, guidance in dimensions:
        prompt = build_structured_prompt(
            context=ctx,
            technique=technique,
            guidance=guidance,
            isolation_rule=(
                "Each test case MUST define its own isolated db_seed and db_post_check, "
                "NEVER depend on another test case's side effects, and NEVER use chained "
                "HTTP setup requests to build preconditions."
            ),
            existing_ids=[tc.tc_id for tc in generated_cases],
        )
        batch = llm_client.generate_structured_testcases(prompt)
        generated_cases.extend(batch)

    assert len(generated_cases) >= min_cases_per_api, "Insufficient test case coverage"
    verify_global_uniqueness(generated_cases, protected_records=ctx.db_schema["defaults"])

    # Generate direct SQLite/DB seed, verify, and cleanup manager script
    db_manager_script = llm_client.generate_db_manager(
        test_cases=generated_cases,
        db_schema=ctx.db_schema,
        commands=["seed", "verify", "cleanup", "status"],
    )
    return generated_cases, db_manager_script


# ============================================================================
# Stage 3: Review Testcase (Human Audit & Edge-Case Extension)
# ============================================================================
def stage3_human_review_and_extend(
    ctx: ApiContext,
    ai_cases: List[TestCase],
    reviewer: Any,
    min_extended_cases: int = 5,
) -> List[TestCase]:
    """Human-in-the-loop quality gate:
    1. Audit 100% of AI-generated cases against the specification (VALID/INCOMPLETE/INVALID).
    2. Fix every INCOMPLETE or INVALID case before freezing the baseline.
    3. Critique blind spots (prompt quality, model limitations, API characteristics) and
       design >= 5 Student-Extended edge cases (e.g., TOCTOU concurrency, normalization,
       protocol/parser robustness, stale/orphan tokens, orphaned DB records)."""
    final_cases: List[TestCase] = []

    for tc in ai_cases:
        verdict, reason, revised_tc = reviewer.audit_against_spec(tc, ctx)
        if verdict == "VALID":
            tc.audit_status = "VALID"
            tc.audit_notes = reason
            final_cases.append(tc)
        elif verdict in ("INCOMPLETE", "INVALID"):
            revised_tc.audit_status = verdict
            revised_tc.audit_notes = f"Fixed after audit: {reason}"
            final_cases.append(revised_tc)

    extended_cases = reviewer.design_extended_edge_cases(
        ctx=ctx,
        existing_cases=final_cases,
        min_count=min_extended_cases,
    )
    for ext_tc in extended_cases:
        ext_tc.audit_status = "EXTENDED"
        final_cases.append(ext_tc)

    return final_cases


# ============================================================================
# Stage 4: Tạo Collection & Environment bằng AI
# ============================================================================
def stage4_generate_postman_artifacts(
    ctx: ApiContext,
    approved_cases: List[TestCase],
    db_manager_script: str,
    llm_client: Any,
) -> ExecutionBundle:
    """Synthesize executable Postman Collection v2.1.0 & Environment from frozen test cases:
    - Specify output file layout & nested folder organization (by Endpoint & Technique).
    - Inject Collection-level Pre-request Script (X-Student-Id header + HMAC signature).
    - Inject Request-level Pre-request Scripts (dynamic JWT generation, ID placeholder resolution).
    - Inject Post-response Test Scripts (pm.test / pm.expect / Ajv JSON Schema validation)."""
    collection_spec = {
        "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
        "folder_structure": ["Endpoint", "Technique (01..05)"],
        "collection_prerequest": {
            "inject_headers": {"X-Student-Id": ctx.student_id},
            "sign_request": "HMAC-SHA256",
        },
        "request_prerequest": ["build_dynamic_jwt_by_auth_mode", "resolve_seeded_db_ids"],
        "post_response_tests": ["http_status", "business_logic", "security_checks", "ajv_schema"],
    }

    collection_json = llm_client.synthesize_postman_collection(
        approved_cases=approved_cases,
        spec=collection_spec,
    )
    environment_json = llm_client.synthesize_postman_environment(
        base_url="http://localhost:3000",
        student_id=ctx.student_id,
        secret_vars=["jwtSecret", "signingSecret"],
    )

    return ExecutionBundle(
        collection_json=collection_json,
        environment_json=environment_json,
        db_manager_script=db_manager_script,
    )


# ============================================================================
# Stage 5: Chạy Test và Báo Cáo (Execute, Verify, Aggregate & Bug Report)
# ============================================================================
def stage5_execute_and_report(
    bundle: ExecutionBundle,
    approved_cases: List[TestCase],
    llm_client: Any,
) -> Dict[str, Any]:
    """Execute tests via Postman GUI or Newman CLI on live local/CI SUT, verify DB state,
    cleanup isolated records, and instruct AI to aggregate results & draft Bug Reports."""
    # 1. Seed isolated DB state & export dynamic IDs into Postman Environment
    run_shell(bundle.db_manager_script, args=["seed", "--export-env"])

    # 2. Execute Postman Collection via Newman (CLI + JSON + HTMLextra reporters)
    newman_raw_json, newman_html_report = run_newman(
        collection=bundle.collection_json,
        environment=bundle.environment_json,
        reporters=["cli", "json", "htmlextra"],
    )

    # 3. Verify DB post-conditions immediately, then cleanup isolated test records
    db_verify_json = run_shell(bundle.db_manager_script, args=["verify", "--json"])
    run_shell(bundle.db_manager_script, args=["cleanup"])

    # 4. Aggregate per-TC API + DB results & generate Excel/Markdown summaries + Bug Reports
    per_tc_results = aggregate_api_and_db_results(approved_cases, newman_raw_json, db_verify_json)
    failing_cases = [r for r in per_tc_results if r["overall_status"] == "FAIL"]

    bug_reports = llm_client.synthesize_bug_reports(
        failing_cases=failing_cases,
        sut_context=bundle,
    )
    excel_workbook = export_excel_summary(approved_cases, per_tc_results, bug_reports)

    return {
        "newman_html_report": newman_html_report,
        "per_tc_results": per_tc_results,
        "bug_reports": bug_reports,
        "excel_workbook": excel_workbook,
    }


# ============================================================================
# End-to-End Pipeline Orchestrator
# ============================================================================
def run_ai_api_test_generator(
    target_endpoint: str,
    use_case_doc: str,
    api_spec_doc: str,
    db_schema_doc: str,
    llm_client: Any,
    reviewer: Any,
    student_id: str = "23120352",
) -> Dict[str, Any]:
    ctx = stage1_build_context(target_endpoint, use_case_doc, api_spec_doc, db_schema_doc, student_id)
    ai_cases, db_manager = stage2_generate_testcases_with_ai(ctx, llm_client, min_cases_per_api=35)
    approved_cases = stage3_human_review_and_extend(ctx, ai_cases, reviewer, min_extended_cases=5)
    bundle = stage4_generate_postman_artifacts(ctx, approved_cases, db_manager, llm_client)
    return stage5_execute_and_report(bundle, approved_cases, llm_client)
