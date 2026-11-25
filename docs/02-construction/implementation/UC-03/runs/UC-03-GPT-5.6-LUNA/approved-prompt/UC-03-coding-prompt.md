---
artifact_type: business-coding-prompt
status: Approved
uc_id: UC-03
uc_name: Start a Live Stream
generated_at: 2026-11-24T18:27:00+07:00
---

# [UC Spec Prompt] UC-03 — Start a Live Stream

## Prompt A: Server Endpoint & Processing

> **Scope:** Build the API endpoint, business logic, validation, and server-side error handling.

Create the `POST /api/v1/sessions/{sessionId}/live-stream/commands` endpoint in `finalsource/be/src/modules/sessions/sessions.controller.ts`, with the service implementation in `finalsource/be/src/modules/sessions/sessions.service.ts` and DTO/types colocated under the sessions module as appropriate.

This endpoint MUST be PROTECTED by the existing `SessionAuthGuard` and Bearer session access token. It accepts the registered or guest session-token form defined by the existing guard.

**Incoming Inputs:**

Required headers: `Authorization: Bearer <session-access-token>`, `Content-Type: application/json`, and non-blank `Idempotency-Key`. Path parameter `sessionId` is a UUID. JSON body is `{ "action": "START" | "STOP", "expectedVersion": integer }`; UC-03 implements `START` and must preserve the declared `STOP` enum for the shared API contract.

Implement the main logic in `SessionsService` using the existing TypeORM `DataSource` transaction/query conventions and the existing `mapStream`, `mapSession`, `RequestIdentity`, and HTTP exception architecture.

**Server Processing & Logic:**

Implement API-LIVE-STREAM-CONTROL for UC-03. Resolve the authenticated principal and participant from the request identity, verify the caller is the joined HOST for the target session, lock the target session row in a transaction, load the one `live_streams` row for the session, and validate the command against the frozen UC-03 rules. The target must be a non-ended `LIVE_STREAM` session with session status `LIVE`, stream status `READY`, matching `expectedVersion`, and action `START`. Trim and require the idempotency key. Preserve the existing idempotency-record/idempotency-response pattern, use operation name `LIVE_STREAM_CONTROL`, hash the canonical command payload, and reject reuse with a different payload.

On a valid start, increment the stream version and set status to `STARTING` with `ended_at` null; do not claim provider completion in this synchronous endpoint. Return the current stream representation and session summary in the normalized response. Provider completion is a separate authenticated adapter concern and must not be invented in this endpoint. Do not alter the schema, migrations, DBML, or migration head.

**Success Contract:**

HTTP 200 with `{ "success": true, "message": "Live stream command accepted.", "data": { "stream": Stream, "session": SessionSummary } }`. Preserve source-defined field names and ISO date serialization conventions. The returned stream must show `status: "STARTING"` and the incremented version.

**Failure Contract:**

Return the existing NestJS exception shape and status mapping for malformed UUID/body or missing required headers (400 or 422 according to existing project conventions), rejected authentication (401), invalid session context or non-host caller (403), missing session or stream (404), idempotency conflict, version/status/session conflicts (409), invalid command/state (422), and unavailable provider/dependency (503 if the implementation introduces an explicit provider boundary). Preserve the source status and message through `{ "success": false, "statusCode": status, "message": message, "timestamp": "ISO-8601", "path": "/api/v1/sessions/{sessionId}/live-stream/commands" }` using `HttpExceptionFilter`.

Use row locking and atomic commit for the command mutation. Keep timestamps in database/ISO conventions, and keep all sensitive tokens out of logs and responses. Follow the existing NestJS, TypeORM, MySQL, DTO, guard, and response patterns without adding dependencies or architectural layers.

## Prompt B: Interface Layout & Design Tokens

> **Scope:** Build the user interface according to the frozen Figma design.

Create the desktop broadcaster live-session start flow in the existing `finalsource/fe/src/App.tsx` session view and `finalsource/fe/src/index.css`, reusing the existing `Icon` component and session-page styling conventions.

The component MUST display:

- The broadcaster preview/live-session canvas with a dark background, large video tile, avatar fallback, microphone state, and top/bottom control bars.
- A visible top-right `Go Live` action alongside the `Record` action before the stream is started; after acceptance, a `STARTING` state and then `LIVE` state must be visible from the returned representations.
- The session menu affordance and technical-failure feedback while keeping the broadcaster interface available.

- **Design Provenance:** Frozen UC-03 coverage uses desktop frames `Go Live` node `6007:87452`, `Preview` node `6007:51102`, `Starting` node `6007:87457`, `Starting` node `6007:87462`, and `Live Session` node `6007:87294`. Native design evidence hashes are `99361c2dd7a31d56424f81035a5adf361dfa19867972d6daf466bc36a0c922bc` for `6007:87452`, `391de3239cc5143d2b9861aa53edd28055bf11350e044401b5a8ff9cf9bebdb4` for `6007:51102`, `55c420321eadfde1ac907a2700ba004a091dd1c403a546137854f4d700a4aa7b` for `6007:87457`, `1a48856b8b38294c754fe202f9415db12e6a7c67fc9a9da1a1b62b8af9917de2` for `6007:87462`, and `e74e62729dc0eaa8893c6f407eb80324a17935973012e866b944609e59238c0c` for `6007:87294`.

- **Viewport & Geometry:** Desktop-only at 1512x982 for the primary Go Live frame. Use 24px outer padding, a 96px top-bar offset, 24px gaps, 790px stage height, 24px bottom-bar padding, 16px rounded video tiles, and full-width flexible stage tiles. Preserve the existing app minimum desktop width and do not claim mobile readiness; the frozen dataset explicitly excludes mobile.

- **Theme Tokens:** Use Inter. Background black `#000`; dim surface `#11131a`; default surface `#191b23`; brighter surface `#2e3038`; high text `#eff0fa`; secondary text `#c5c6d0`; muted text `#8f9099`; bright primary `#538dff`; default primary `#2572ed`; disabled primary `#004299` with text `#84aaff`; border bright `#272a31`; divider `#1d1f27`; error `#c74e5b`; error text `#ff9d9d`; purple avatar `#7e47eb`. Buttons use 8px radius, video tiles 16px radius, 16px/24px spacing as shown, 16px semibold button text with 24px line height and 0.5px tracking.

- **Copy & Visual States:** Exact visible copy includes `Record`, `Go Live`, `LIVE`, `Start`, `Get Started`, `Setup your audio and video before joining`, `You are the first to join`, and `Enter name` where the corresponding captured state uses it. `Go Live` is blue and enabled only for the host in the ready state. While the command is pending, disable it, retain the session canvas, and show a starting/loading treatment. In `STARTING`, preserve the preview and display the starting state. In `LIVE`, show a red live indicator and `LIVE`. The menu opens the available broadcaster actions. A failed start displays a technical-failure alert/state and leaves the interface usable. Use the existing media fallback and icon-button states; do not make design-only controls functional unless UC-03 defines their behavior.

- **Embedded Graphics:** Use the existing inline SVG `Icon` component for record/camera/microphone/microphone-off/dots/close/arrow and the red live indicator. For the brand mark and simple live dot, use the existing pure-CSS equivalents already in `index.css`: six 3px-by-32px bars centered in a 32px box for the blue mark, and an 8px circular `#eb4747` dot. Do not reference Figma files or dataset paths from generated source.

**Implementation Notes:**

Implement the embedded desktop UI specification and existing inline/CSS icon equivalents. Preserve layout, spacing, typography, colors, component states, accessibility labels, and desktop-only scope. UC-backed controls must be functional; design-only controls remain visual. If the current session view lacks the broadcaster-specific `Go Live` control, add the smallest design-consistent control in the top-right action group and map it to Prompt C.

## Prompt C: Client Data & Action Flow

> **Scope:** Connect the live-session UI to the live-stream command and session-state APIs and implement the successful flow.

Continue working on the existing session view in `finalsource/fe/src/App.tsx` and API functions in `finalsource/fe/src/api/sessions.ts`.

Add React state for `streamCommandPending`, `streamCommandError`, and the current stream representation, using the existing component state and `axios` client approach. Implement `startLiveStream()` to send `POST /api/v1/sessions/{sessionId}/live-stream/commands` with headers `Authorization`, `Content-Type: application/json`, and a fresh stable `Idempotency-Key` for the command attempt, and body `{ action: 'START', expectedVersion: currentStream.version }`. Use the configured session token and session ID already held by the app.

**Outgoing Request:**

`{ action: 'START', expectedVersion: currentStream.version }`; the expected version is the stream version returned by join/session-state data, not the session version.

**Success Contract:**

Read `data.stream` and `data.session` from the normalized HTTP 200 response. On success:

1. Store the returned stream and session representations.
2. Render the returned `STARTING` state and disable duplicate start commands while pending.
3. Preserve the current session token, participant state, media tracks, and broadcaster interface.
4. Refresh `GET /api/v1/sessions/{sessionId}/state` with `Accept: application/json` so the client renders the later provider-completed representation; repeat refresh only through the existing bounded/session refresh convention.

If the refreshed representation is `LIVE`, render the live pill and viewer-facing live outcome. Preserve idempotency across retries of the same user action and do not reuse a key for a materially different payload.

## Prompt D: Input Guards, Loading & Errors

> **Scope:** Complete client-side validation, loading state, and error handling.

Refine `startLiveStream()` in the session view.

**Pending / Busy:**

When `streamCommandPending` is true:

- Disable the `Go Live` button.
- Display a starting/loading state consistent with the frozen `Starting` frames.
- Prevent duplicate submissions and preserve the existing session controls/media interface.

**Failure Feedback:**

If the command or state refresh returns a 400, 401, 403, 404, 409, 422, or 503 response, or the browser request fails, display a technical-failure state using the existing alert/error visual treatment and the normalized API message when present. Keep the broadcaster interface available and clear the pending state so the host can retry after the state is current. Do not expose bearer tokens or raw sensitive payloads.

**Client Pre-Checks:**

Before calling the command operation, require a valid active session ID, session token, joined HOST participant, live-stream session kind, stream representation, `READY` stream status, and integer expected version. Do not call the operation when the command is already pending, the stream is not `READY`, the caller is not the host, or the required session context is absent. Backend validation remains authoritative; a 409 must trigger a state refresh before allowing a retry.

## Prompt E: Domain Rules & Constraints

> **Scope:** Enforce all frozen Business Rules accurately across frontend and backend trust boundaries.

### Business Rule: BR-SLS-01
- **Title & Kind:** Authenticated Membership · natural language precondition
- **Specification:** The requester must be authenticated, belong to the requested session, and be a joined participant with the HOST role. The requester's identity must match the authenticated principal, and the participant must be associated with the specified session. (Scope: `LiveStreamService::start(command: StreamControlCommand, stream: LiveStream, session: Session): LiveStream`)
- **Enforcement & Failure:** backend · Reject the request with the existing authentication/authorization error mapping; exact source message is not frozen. · Trace: UC-03 BF-1.2; API-LIVE-STREAM-CONTROL authorization.

### Business Rule: BR-SLS-02
- **Title & Kind:** Target Session · natural language precondition
- **Specification:** The requested session must match the provided session, and the session must not have ended. (Scope: `LiveStreamService::start(command: StreamControlCommand, stream: LiveStream, session: Session): LiveStream`)
- **Enforcement & Failure:** backend · Reject an ended or mismatched session using the existing conflict/authorization mapping; exact source message is not frozen. · Trace: UC-03 BF-1.2; `sessions.status`.

### Business Rule: BR-SLS-03
- **Title & Kind:** Command Key · natural language precondition
- **Specification:** The control request must contain an idempotency key that is neither null nor empty or whitespace-only. (Scope: `LiveStreamService::start(command: StreamControlCommand, stream: LiveStream, session: Session): LiveStream`)
- **Enforcement & Failure:** backend and frontend · Reject a missing or blank `Idempotency-Key`; exact source message is not frozen. · Trace: UC-03 BF-1.2; API-LIVE-STREAM-CONTROL headers.Idempotency-Key.

### Business Rule: BR-SLS-04
- **Title & Kind:** Stream Target and Version · natural language precondition
- **Specification:** The request must perform the START action on a session of type LIVE_STREAM whose status is LIVE. The target stream must belong to that session, and the expected stream version specified in the request must match the current version. (Scope: `LiveStreamService::start(command: StreamControlCommand, stream: LiveStream, session: Session): LiveStream`)
- **Enforcement & Failure:** backend and frontend · Reject an invalid action, kind, session status, stream target, or stale version; use conflict/validation status according to existing exception conventions. · Trace: UC-03 BF-1.2; API request body and response stream.

### Business Rule: BR-SLS-05
- **Title & Kind:** Same Stream Version · natural language postcondition
- **Specification:** Upon successful processing, the returned result must be the updated stream object, and its version must increase by exactly one compared with its version before processing. (Scope: `LiveStreamService::start(command: StreamControlCommand, stream: LiveStream, session: Session): LiveStream`)
- **Enforcement & Failure:** backend and database transaction · Do not commit a partial mutation; return the committed incremented stream representation. · Trace: UC-03 BF-1.3/BF-1.4; `live_streams.version`.

### Business Rule: BR-SLS-06
- **Title & Kind:** Ready Only · natural language precondition
- **Specification:** A livestream must be in the READY state before a start request can be processed. (Scope: `LiveStreamService::start(command: StreamControlCommand, stream: LiveStream, session: Session): LiveStream`)
- **Enforcement & Failure:** backend and frontend · Reject a start for a non-READY stream; exact source message is not frozen. · Trace: UC-03 BF-1.1/BF-1.2; `stream.status`.

### Business Rule: BR-SLS-07
- **Title & Kind:** Starting · natural language postcondition
- **Specification:** When the start request is processed, the stream must transition to the STARTING state, and its endedAt timestamp must remain unset. (Scope: `LiveStreamService::start(command: StreamControlCommand, stream: LiveStream, session: Session): LiveStream`)
- **Enforcement & Failure:** backend and frontend · HTTP 200 returns the STARTING representation; the client displays the starting state. · Trace: UC-03 BF-1.3/BF-1.4; API-LIVE-STREAM-CONTROL success response.

### Business Rule: BR-SLS-08
- **Title & Kind:** Provider Completion Target · natural language precondition
- **Specification:** The completion request must come from an authenticated streaming provider and match the target session and stream. The resource ID must identify the target stream, and the expected version must match the stream's current version. The stream must be in the STARTING state, the session must be LIVE, and the operation must be performed under a transaction that locks the target session and commits atomically. (Scope: `LiveStreamService::complete(command: ProviderCompletion, stream: LiveStream, session: Session): LiveStream`)
- **Enforcement & Failure:** backend/provider adapter · Out of scope for this host command endpoint; any provider completion implementation must enforce the complete target and atomic-commit precondition. · Trace: UC-03 BF-1.5; provider completion model in UC-03.

### Business Rule: BR-SLS-09
- **Title & Kind:** Provider Completion State · natural language postcondition
- **Specification:** Upon processing the provider completion, the stream and session versions must each increase by exactly one. If the provider reports success, the stream must transition to LIVE and its startedAt timestamp must be set. Otherwise, the stream must return to READY. (Scope: `LiveStreamService::complete(command: ProviderCompletion, stream: LiveStream, session: Session): LiveStream`)
- **Enforcement & Failure:** backend/provider adapter and database transaction · Out of scope for the host command endpoint; the state refresh must display the resulting LIVE or READY representation when available. · Trace: UC-03 BF-1.5; API-SESSION-STATE `data.stream`.

## Prompt F: Context & Precedence

> **Scope:** Use this prompt together with the target manifests and lockfiles, the approved MySQL schema at `docs/00-context/engineering/schema.dbml`, the configured live database baseline, the frozen API contracts `api-live-stream-control.md` and `api-session-state.md`, the frozen UC-03 desktop design specification above, and existing conventions in `finalsource/be/src/modules/sessions`, `finalsource/fe/src/api/sessions.ts`, `finalsource/fe/src/App.tsx`, and `finalsource/fe/src/index.css`.

| Priority | Authority |
| :---: | :--- |
| 1 | Approved UC prompt requirements (Prompts A–E) |
| 2 | Pinned API contracts, DBML schema & project engineering rules |
| 3 | Embedded Prompt B design tokens, states & inline SVGs |
| 4 | Existing `finalsource/` architecture & patterns |
