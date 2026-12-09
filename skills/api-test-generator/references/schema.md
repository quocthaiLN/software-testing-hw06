# JSON Schema Validation Test Case Guide

Use this guide in **Step 3 (Test Case Design)** and **Step 6 (Postman Test Scripts)** to enforce strict API response contracts using **JSON Schema Draft-07** and Postman's built-in `Ajv` validator.

---

## 1. Core Principle

Status code checks alone miss contract regressions (missing required fields, wrong primitive types like `"10"` instead of `10`, unexpected `null`, leaked internal properties like `password`, or `text/html` error pages). Include dedicated **Schema Validation** test cases covering:
1. **Success (`2xx`) Collection / Item / Action Schemas**
2. **Client Error (`4xx`) & Server Error (`5xx`) Schemas**
3. **Header Contracts** (`Content-Type: application/json`)

---

## 2. Schema Design Rules (Draft-07)

- Explicitly declare `"type"`, `"required"`, and `"properties"` on every object schema.
- Set `"additionalProperties": false` (or explicitly forbid sensitive keys like `password`, `hash`, `stack`) to catch accidental data leaks.
- Constrain enums (`"enum": ["percent", "fixed"]`), numeric bounds (`"minimum": 0`), and non-empty strings (`"minLength": 1`).
- Define a unified error contract schema for all `4xx`/`5xx` responses:

```json
{
  "type": "object",
  "required": ["error"],
  "properties": {
    "error": { "type": "string", "minLength": 1 }
  },
  "additionalProperties": false
}
```

### Example Success Item Schema (Parameterized Reference)
```json
{
  "type": "object",
  "required": ["id", "code", "type", "discount_value", "min_order_amount", "expired_at", "is_active", "max_uses_per_user"],
  "properties": {
    "id": { "type": "integer", "minimum": 1 },
    "code": { "type": "string", "minLength": 1 },
    "type": { "type": "string", "enum": ["percent", "fixed"] },
    "discount_value": { "type": "number", "exclusiveMinimum": 0 },
    "min_order_amount": { "type": "number", "minimum": 0 },
    "expired_at": { "type": "string", "minLength": 1 },
    "is_active": { "type": "integer", "enum": [0, 1] },
    "max_uses_per_user": { "type": "integer", "minimum": 1 }
  },
  "additionalProperties": false
}
```

---

## 3. Recommended Schema Test Cases per Endpoint

Include at least **3–5 Schema Test Cases per endpoint**:
1. **Valid `2xx` Full Contract**: Validate entire response body (or array items) against strict Draft-07 schema + `Content-Type: application/json`.
2. **Valid `2xx` Boundary/Special Data Contract**: Validate schema holds when numeric fields are `0`, strings contain Unicode, or optional/nullable fields are at edge values.
3. **Error `401`/`403` Auth Error Contract**: Validate unauthorized/forbidden response strictly matches `apiError` schema `{ "error": string }` and is JSON (not HTML).
4. **Error `400`/`404`/`409` Client Error Contract**: Validate validation/not-found/conflict responses match `apiError` schema and do NOT contain raw DB error tokens (`SQLITE_`, `Sequelize`, `SyntaxError`).
5. **No Sensitive Field Leakage**: Explicitly assert sensitive columns (e.g., `password`, `secret`, `stack`) are absent from response objects.

---

## 4. Postman `Ajv` Validation Snippet

Use this pattern inside Post-response Test Scripts in Step 6:

```javascript
const Ajv = require("ajv");
const ajv = new Ajv({ allErrors: true, logger: false });

pm.test("[" + tcId + "] Response matches JSON Schema (Draft-07)", function () {
  pm.expect(jsonParseError, "Response must be valid JSON").to.be.null;
  const validate = ajv.compile(expectedSchema);
  const valid = validate(jsonData);
  pm.expect(valid, "Schema errors: " + JSON.stringify(validate.errors)).to.be.true;
});
```
