---
artifact_type: business-coding-prompt
status: Approved
uc_id: UC-08
uc_name: View Session Participants
generated_at: 2026-11-24T16:30:00+07:00
---

# [UC Spec Prompt] UC-08 — View Session Participants

## Prompt A: Server Endpoint & Processing

> **Scope:** Build the API endpoint, business logic, validation, and server-side error handling.

Create the `GET /api/v1/sessions/{sessionId}/participants` endpoint in the existing NestJS HTTP controller/module structure under `finalsource/be/src/`. Keep the endpoint protected by the existing Bearer session access-token mechanism, accepting registered or guest tokens.

**Incoming Inputs:**

Required `Authorization: Bearer <session-access-token>` and `Accept: application/json` headers. Required UUID path parameter `sessionId`. Optional URI-encoded JSON-string query parameter `cursor`; optional integer `pageSize`, default 50. No request body.

Implement the main logic through the existing collaboration-service/query-helper and API command-dispatch conventions. Resolve the authenticated request-local principal, participant, and session from the trusted session context; do not use process-global request state.

**Server Processing & Logic:**

Implement API-PARTICIPANT-LIST for UC-08. On a joined-session participants-panel request, validate authentication and membership, bind the requester participant to the authenticated principal and requested session, reject ended sessions, validate `pageSize` in the inclusive range 1..50, and validate the opaque cursor's decoding, signature, collection name (`participants`), and session binding. Read only joined participants for the requested session, ordered by immutable `(joinedAt, id)` ascending keyset pagination. Return no domain writes. Preserve public participant representations only; never expose secrets or private credentials. `nextCursor` is null only when the scan is exhausted and each page contains at most `pageSize` unique participant IDs.

**Success Contract:**

HTTP 200 with `{ "success": true, "message": "[existing source-defined success message]", "data": { "items": [Participant], "nextCursor": "opaque-token-or-null" } }`. Do not invent or rename source-defined participant fields or message semantics.

**Failure Contract:**

Return the existing normalized error envelope for malformed wire input (400), rejected authentication (401), rejected access context or non-membership (403), unavailable session/resource (404), and temporarily unavailable collaboration service (503): `{ "success": false, "statusCode": [STATUS], "message": "[source-defined message]", "timestamp": "[ISO-8601]", "path": "/api/v1/sessions/{sessionId}/participants" }`. The client must remain in the joined session and show the unavailable participant-panel state for EF-1. Follow existing architecture and do not add dependencies or alter schema/migrations.

## Prompt B: Interface Layout & Design Tokens

> **Scope:** Build the user interface according to the frozen Figma design.

Create the desktop joined-session participant panel using the existing React 18, TypeScript, Vite, React Router, and project styling/component conventions in `finalsource/fe/`. The UC-authorized viewport is desktop only; mobile references are excluded from this run.

The component MUST display:

- A right-side participants panel opened from the session participant control, with a close control that restores the session layout.
- A participant header/title, participant count/control styling, and a list of public participant rows showing avatar/initials, display name, visible role/state, and the existing overflow affordance where present in the frame.
- Loading, empty/unavailable, pagination/continuation, and closed-panel treatments without closing the session on participant-list failure.

- **Design Provenance:** `Default` frame node `6007:58204` (page `6007:55138`), plus required state frames `6007:58211`, `6007:58218`, and `6007:58225`; dataset `100ms-2026-11-24-002`; native design hashes are the checksum-valid hashes recorded for these node metadata files in the frozen dataset manifest/checksums. Use the exact frozen node IDs for traceability.

- **Viewport & Geometry:** Desktop frame viewport 1512x982. Preserve the dark joined-session canvas, top and bottom desktop bars, and a right-side participant panel aligned to the right edge. The panel is a fixed-width desktop surface with internal 16px content padding, 16px row gaps where shown, 12px row padding, and a divider between participant rows and pagination. The panel overlays the session content while open and is removed/restored on close. Do not implement mobile layout in this UC.

- **Theme Tokens:** Use existing project tokens matching the frozen design: background/dim `#000000`, background/default `#0b0e15`, surface/dim `#11131a`, surface/brighter `#2e3038`, border/default `#1d1f27`, border/bright `#272a31`, on-surface/high `#eff0fa`, on-surface/medium `#c5c6d0`, primary/bright `#538dff`, error/default `#c74e5b`, white `#ffffff`, and dim overlay `rgba(0,0,0,0.64)`. Use Inter; 16px/24px regular or semibold with 0.5px tracking, 14px/20px regular or semibold with 0.25px tracking, and 34px/40px semibold with 0.25px tracking where applicable. Buttons/rows use 8px radii; larger panel surfaces use the frozen 16px radius; borders are 1px solid.

- **Copy & Visual States:** Preserve exact frozen copy when present, including `LIVE`, `View All`, visible participant names/initials only as design examples, and the participant-panel title/copy from the captured frame. The close control is enabled. Participant rows are read-only for UC-08; design-only overflow controls remain visual. Show a loading state while the list request is pending, an empty list when `items` is empty, a continuation affordance when `nextCursor` is non-null, and an unavailable state when the request fails. The unavailable state must not close the session. Use the captured avatar/initials, overflow, people, chevron, close, microphone/network, and panel icons as inline SVG/CSS equivalents; no temporary Figma URLs or dataset file paths may be used at runtime.

- **Embedded Graphics:** Use inline, project-token-colored equivalents for every required icon: close (`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`), people (`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 19c.6-3 2.6-5 6-5s5.4 2 6 5M16 11c2.8.2 4.4 1.7 5 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`), chevron-right (`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`), overflow (`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>`), and status/microphone icons using the same existing inline SVG convention. Keep icon boxes at the captured 16px, 20px, 24px, or 32px sizes and use `currentColor`.

**Implementation Notes:**

Implement the embedded desktop specification with the existing styling system and component conventions. UC-backed open/close, fetch, render, pagination, loading, and unavailable behavior must be functional. Do not add mobile behavior, new dependencies, or schema changes.

## Prompt C: Client Data & Action Flow

> **Scope:** Connect the participant panel to API-PARTICIPANT-LIST and API-SESSION-STATE and implement the successful flow.

Continue working on the participant-panel component. Use the existing API client/request approach and existing session/auth state. Opening the panel must issue `GET /api/v1/sessions/{sessionId}/participants?pageSize=50` with the Bearer session access token and `Accept: application/json`; include `cursor` only for a subsequent page. The session-state endpoint remains the existing joined-session representation source and may be refreshed using `GET /api/v1/sessions/{sessionId}/state` with optional `reactionCursor` according to existing conventions; it is not a replacement for the participant-list endpoint.

**Outgoing Request:**

Path state: authenticated `sessionId`. Query state: `{ pageSize: 50, cursor?: string }`. No request body. Treat `nextCursor` as opaque and URI-encode it through the existing client.

**Success Contract:**

Read participants from normalized `response.data.items` and continuation from `response.data.nextCursor`. When successful: (1) render the returned joined public participant representations in order; (2) retain the session layout and open panel; (3) store the opaque continuation cursor; (4) request the next page only when the user activates the continuation affordance; (5) replace/append pages without duplicate participant IDs according to existing list conventions; and (6) clear the unavailable state.

## Prompt D: Input Guards, Loading & Errors

> **Scope:** Complete client-side validation, loading state, and error handling.

Refine the participant-panel loading function in the existing component/hook used by the joined-session interface.

**Pending / Busy:**

When the initial or continuation request is pending, show the existing loading treatment, disable the panel action that would create a duplicate request, and prevent duplicate page fetches. Keep the joined session visible. The close control remains available.

**Failure Feedback:**

If the API returns 400, 401, 403, 404, or 503, or the browser request fails, render the frozen unavailable participant-panel state using the captured feedback style and source-defined message when available. Keep the panel/session open and do not discard the current session state. If a continuation page fails, keep already-rendered participants and show the unavailable continuation state. Do not retry automatically unless the existing client convention explicitly does so.

**Client Pre-Checks:**

Before the request, require a joined-session context and a non-empty session ID; clamp the client page size to 50 and pass only an opaque cursor returned by the server. Do not call the API when the panel has no valid joined session context. Backend authentication, membership, session-status, cursor, and page-size validation remains authoritative.

## Prompt E: Domain Rules & Constraints

> **Scope:** Enforce all frozen Business Rules accurately across frontend and backend trust boundaries.

### Business Rule: BR-VSP-01
- **Title & Kind:** Authenticated Membership · natural language precondition
- **Specification:** Listing participants requires an authenticated RequestContext matching query.sessionId and query.requesterParticipantId, backed by a JOINED Participant matching requesterParticipantId, RequestContext.principalId, and query.sessionId. (Scope: `CollaborationService::listParticipants(query: ParticipantListQuery, session: Session): ParticipantPage`)
- **Enforcement & Failure:** backend · Existing authorization error response; source contract permits HTTP 401/403 by authentication/access condition. · Trace: API-PARTICIPANT-LIST authorization; UC-08 BF-1.2–BF-1.3.

### Business Rule: BR-VSP-02
- **Title & Kind:** Page Input · natural language precondition
- **Specification:** query.sessionId must match session.id, session.status must not be ENDED, query.pageSize must be between 1 and 50 inclusive, and any supplied cursor must be validly decoded, signed, and bound to session.id and the 'participants' collection. (Scope: `CollaborationService::listParticipants(query: ParticipantListQuery, session: Session): ParticipantPage`)
- **Enforcement & Failure:** backend · Existing validation/resource error response; source contract permits HTTP 400 for malformed input and HTTP 404/503 for unavailable resources/services. · Trace: API-PARTICIPANT-LIST query validation; UC-08 BF-1.2 and EF-1.

### Business Rule: BR-VSP-03
- **Title & Kind:** Participant Page · natural language postcondition
- **Specification:** The returned ParticipantPage provides a live keyset slice ordered ascending by (joinedAt, id), containing at most query.pageSize items all belonging to session.id with status JOINED (and nextCursor null when exhausted). (Scope: `CollaborationService::listParticipants(query: ParticipantListQuery, session: Session): ParticipantPage`)
- **Enforcement & Failure:** backend · Return only the valid participant page; unavailable service follows the existing 503 envelope. · Trace: API-PARTICIPANT-LIST 200 data.items/data.nextCursor; UC-08 BF-1.3–BF-1.4.

### Business Rule: BR-VSP-04
- **Title & Kind:** State Reader · natural language precondition
- **Specification:** Reading session state requires an authenticated RequestContext matching session.id and participant.id (with matching principalId and sessionId), where either participant.status is JOINED or session.status is ENDED, and any supplied reactionCursor is a valid signed cursor for session.id and 'reactions'. (Scope: `SessionService::readState(session: Session, participant: Participant, reactionCursor: String): SessionState`)
- **Enforcement & Failure:** backend · Existing session-state authentication/access/validation error envelope. · Trace: API-SESSION-STATE authorization and reactionCursor validation; UC-08 precondition and Notes.

### Business Rule: BR-VSP-05
- **Title & Kind:** State Snapshot · natural language postcondition
- **Specification:** The returned SessionState contains the session, selfParticipant, associated LiveStream (or null), latest Recording ordered by (createdAt, id) including terminal records (or null), active ContentShare for the session (or null), and the caller's MediaPreference and ViewPreference. (Scope: `SessionService::readState(session: Session, participant: Participant, reactionCursor: String): SessionState`)
- **Enforcement & Failure:** backend · Return the normalized session-state response or its existing error envelope. · Trace: API-SESSION-STATE 200 data fields; UC-08 POST-1.

### Business Rule: BR-VSP-06
- **Title & Kind:** State Audience · natural language postcondition
- **Specification:** SessionState.stageRequests includes all StageRequest records in the session when the caller is HOST, or only the caller's own requests otherwise; reactions includes up to 50 reaction events in ascending sequence from reactionCursor, and nextReactionCursor retains a high-water mark even when no new events are returned. (Scope: `SessionService::readState(session: Session, participant: Participant, reactionCursor: String): SessionState`)
- **Enforcement & Failure:** backend · Return the audience-filtered state and bounded reaction page using existing response/error semantics. · Trace: API-SESSION-STATE 200 stageRequests/reactions/nextReactionCursor.

### Business Rule: BR-VSP-07
- **Title & Kind:** Unique Roster Entries · natural language postcondition
- **Specification:** All participant entries returned in a participant page must have distinct id values. (Scope: `CollaborationService::listParticipants(query: ParticipantListQuery, session: Session): ParticipantPage`)
- **Enforcement & Failure:** backend and frontend · Backend returns unique IDs; frontend must not append a duplicate ID when combining pages. · Trace: API-PARTICIPANT-LIST data.items; UC-08 BF-1.4.

## Prompt F: Context & Precedence

> **Scope:** Use Prompts A-E with the project rules and target manifests/lockfiles, the approved DB contract, the approved API contracts API-PARTICIPANT-LIST and API-SESSION-STATE, the embedded desktop Figma specification and inline SVG assets in Prompt B, and existing `finalsource/` source conventions. Prioritize explicit UC/API/business-rule requirements, then the approved database/project contracts, then the embedded design specification, then existing conventions. Do not change schema, migrations, authentication semantics, public response fields, or frozen rule meaning.

| Priority | Authority |
| :---: | :--- |
| 1 | Approved UC prompt requirements (Prompts A–E) |
| 2 | Pinned API contracts, DBML schema & project engineering rules |
| 3 | Embedded Prompt B design tokens, states & inline SVGs |
| 4 | Existing `finalsource/` architecture & patterns |
