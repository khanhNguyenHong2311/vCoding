---
artifact_type: business-coding-prompt
status: Draft | Approved
uc_id: <UC-ID>
uc_name: <Use case name>
generated_at: <ISO-8601 timestamp>
---

# [UC Spec Prompt] <UC-ID> — <Use case name>

## Template Guide (Remove Before Finalizing)

| Source Input | Location |
| :--- | :--- |
| Use Case Specification | `docs/01-inception/use-cases/<ACTIVE-UC-FILE>.md` |
| Business Rules | `docs/01-inception/business-rules/<ACTIVE-BUSINESS-RULE-FILE>.md` |
| API Contracts | `docs/01-inception/api-contracts/<RELATED-API-CONTRACT>.md` (empty if client-local) |
| Database Schema | `docs/00-context/engineering/schema.dbml` & live DB instance |
| Design Dataset | `resource/figma-design-dataset/<DATASET-VERSION>/<SNAPSHOT-DIR>/` |
| Codebase & Skill Rules | `finalsource/` & `.codex/skills/gen-coding-prompt/SKILL.md` |

**Authoring Checklist:**
1. Replace every `<...>` and `[...]` token strictly from verified project inputs; never invent endpoints, fields, thresholds, or statuses.
2. When `api_contracts: []`, adapt Prompts A, C, and D to browser/local state only and drop HTTP placeholders.
3. Inline Figma frame names, node IDs, design SHA-256 hashes, layout/tokens, copy, interactive states, and `<svg>...</svg>` (or CSS equivalents) directly inside Prompt B.
4. Keep every Business Rule ID (`### Business Rule: BR-...`) and authoritative/OCL statement intact under Prompt E without fabricating missing evidence.
5. Delete this entire `## Template Guide` section before saving the approved UC prompt.

## Prompt A: Server Endpoint & Processing

> **Scope:** Implement the `[HTTP METHOD] [API PATH]` backend handler, input validation, persistence, and error mapping for `[USE CASE / API ID]`.

- **Entry & Access:** `[BACKEND ENTRY POINT]` (`[PUBLIC / PROTECTED]` via `[AUTHENTICATION MECHANISM]`) → `[BUSINESS LOGIC LOCATION]`
- **Inputs:** `[REQUEST BODY / QUERY PARAMS / PATH PARAMS]`

**Server Processing & Contracts:**
- **Execution Flow:** Run normalization, validation, authorization, transactional writes, concurrency guards, and sensitive-data checks using existing NestJS/TypeORM patterns (no unapproved schema changes or new libraries).
- **Success (`[SUCCESS RESPONSE]`):** Return `{ "success": true, "message": "[MESSAGE]", "data": [DOMAIN PAYLOAD] }` keeping source field names intact.
- **Failure (`[ERROR RESPONSE]`):** Map `[ERROR CONDITION]` → `[ERROR TYPE / HTTP STATUS]` as `{ "success": false, "statusCode": [STATUS], "message": "[MESSAGE]", "timestamp": "[ISO-8601]", "path": "[API PATH]" }`.

## Prompt B: Interface Layout & Design Tokens

> **Scope:** Deliver `[COMPONENT NAME]` (`[FRONTEND TECHNOLOGIES]`) strictly matching the embedded Figma specification.

- **Key UI Controls:** `[UI ELEMENT 1]`, `[UI ELEMENT 2]`, `[UI ELEMENT 3]`
- **Design Provenance:** `[IDENTIFIED FIGMA FRAME NAMES, NODE IDS, AND NATIVE-DESIGN SHA-256 HASHES]`
- **Viewport & Geometry:** `[VIEWPORT SCOPE, CONTAINER SIZES, PADDING, GAPS, ALIGNMENT]`
- **Theme Tokens:** `[HEX/ALPHA COLORS, TYPOGRAPHY, RADII, BORDERS, SCRIMS]`
- **Copy & Visual States:** `[EXACT COPY, PLACEHOLDERS, ENABLED/DISABLED/LOADING/ERROR/MODAL STATES]`
- **Embedded Graphics:** `[INLINE <svg>...</svg> MARKUP OR PURE CSS EQUIVALENTS]`

Wire UC-specified actions to real logic; keep purely visual controls static. If a UC control is missing from Figma, add the minimal style-matched element and note it.

## Prompt C: Client Data & Action Flow

> **Scope:** Integrate `[COMPONENT NAME]` with `[API PATH FROM PROMPT A / CLIENT-LOCAL STATE]` via async `[FUNCTION NAME]`.

- **State Layer:** `[STATE / FORM MANAGEMENT APPROACH]`
- **Outgoing Request / Command:** `[REQUEST PAYLOAD OR LOCAL COMMAND STATE]` using the existing API/state layer.
- **Response Handling:** Unwrap `[SUCCESS RESPONSE FROM PROMPT A / LOCAL OUTCOME]` and preserve idempotency, timezone, and precision rules.

**Post-Success Sequence:**
1. `[SUCCESS ACTION 1]`
2. `[SUCCESS ACTION 2]`
3. `[UPDATE STATE / SESSION]`
4. `[NAVIGATE / REFRESH DATA]`

## Prompt D: Input Guards, Loading & Errors

> **Scope:** Protect `[FUNCTION NAME]` in `[COMPONENT NAME]` with pre-checks, busy locks, and error recovery.

- **Client Pre-Checks:** Validate `[USE CASE / API ID]` rules first; on failure render feedback at `[VALIDATION MESSAGE LOCATION]` and skip submission (server stays authoritative).
- **Pending / Busy (`[LOADING STATE]` = true):** Disable `[SUBMIT / ACTION BUTTON]`, show `[SPINNER / LOADING TEXT]`, and ignore duplicate triggers.
- **Failure Feedback:** When `[THE API RETURNS ERROR CONDITION / LOCAL OPERATION FAILS]`, surface `[ERROR MESSAGE]` at `[ERROR DISPLAY LOCATION]` while keeping user context intact.

## Prompt E: Domain Rules & Constraints

> **Scope:** Enforce all frozen Business Rules accurately across trust boundaries.

### Business Rule: `[BR-ID]`
- **Title & Kind:** `[rule name]` · `natural language precondition | natural language postcondition | natural language invariant`
- **Specification:** `[plain natural-language rule statement]` (Scope: `[operation or entity scope]`)
- **Enforcement & Failure:** `[frontend | backend | database | multiple]` · `[source-backed status/message/state, or unresolved]` · Trace: `[UC step/API/UI/source range]`

## Prompt F: Context & Precedence

> **Scope:** Apply Prompts A–E with repository conventions, manifests/lockfiles, API/DB contracts, and the inline Prompt B design spec.

| Priority | Authority |
| :---: | :--- |
| 1 | Approved UC prompt requirements (Prompts A–E) |
| 2 | Pinned API contracts, DBML schema & project engineering rules |
| 3 | Embedded Prompt B design tokens, states & inline SVGs |
| 4 | Existing `finalsource/` architecture & patterns |
