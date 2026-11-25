---
artifact_type: business-coding-prompt
status: Approved
uc_id: UC-02
uc_name: Join a Session
generated_at: 2026-11-24T15:26:36+07:00
---

# [UC Spec Prompt] UC-02 — Join a Session

## Prompt A: Server Endpoint & Processing

> **Scope:** Build the API endpoint, business logic, validation, and server-side error handling.

Create `POST /api/v1/sessions/{sessionId}/participants` in the existing NestJS backend session feature. The endpoint is protected by the existing Bearer session access-token mechanism and requires authorization.

**Incoming Inputs:**

Path `sessionId` is a required UUID string. Headers are `Authorization: Bearer <session-access-token>`, `Content-Type: application/json`, and required opaque `Idempotency-Key`. JSON body: required string `displayName`, required booleans `microphoneEnabled` and `cameraEnabled`, and nullable optional strings `microphoneDeviceId`, `cameraDeviceId`, `speakerDeviceId`, and `virtualBackgroundId`.

Implement the flow in the existing controller/service/gateway/repository conventions. Use the authenticated request context for principal and session identity; do not trust caller-supplied identity fields.

**Server Processing & Logic:**

Implement `API-SESSION-JOIN` for UC-02. Validate and trim the display name (non-empty, maximum 50 characters), validate the optional active virtual background, reject ended or mismatched sessions, duplicate joined membership, and capacity overflow (video conference <100 joined participants; live stream <1000 joined participants and at most 10 non-viewers). Execute through `MutationGateway` with the session locked, SERIALIZABLE isolation, atomic commit, and the existing 24-hour idempotency record policy. A replay with the same payload returns the stored response without dispatch; a key reused with a different payload is rejected without domain effects.

Create the participant, media preference, and equal-prominence view preference transactionally. Trim the persisted display name; assign HOST to the designated host, VIEWER for live streams otherwise, and BROADCASTER for video conferences otherwise. Viewers cannot enable microphone or camera. A host join sets the host participant and session status to LIVE. Increment session version only for a newly completed dispatch.

**Success Contract:**

Return HTTP 201 with `{ "success": true, "message": "<existing project success message>", "data": { "participant": Participant, "session": SessionSummary, "stream": Stream|null, "media": MediaPreference, "view": ViewPreference } }`, preserving source-defined response fields and message semantics.

**Failure Contract:**

Return the existing project error shape and source-backed status for malformed JSON/schema (400), rejected authentication (401), rejected access context (403), unavailable session (404), duplicate/capacity/idempotency conflict (409), rejected business command (422), and temporary dependency failure (503). Preserve the source status and message through `{ "success": false, "statusCode": <status>, "message": "<source message>", "timestamp": "<ISO-8601>", "path": "/api/v1/sessions/{sessionId}/participants" }`. Do not invent messages or alter schema/migrations.

## Prompt B: Interface Layout & Design Tokens

> **Scope:** Build the desktop join-preview and joined-session UI according to the frozen Figma dataset.

Create the UC-02 join-preview/session entry experience using the existing React 18, TypeScript, Vite, React Router and project styling conventions. Desktop scope only; mobile references in the UC are outside the authorized dataset.

The component must display the preview identity/name control, microphone and camera controls, device/background selections where supported by existing UI conventions, Join action, joined-session participant tile, and the returned recovery/error state while preserving preview context.

- **Design Provenance:** `Join` node `6007:57987`, native snapshot SHA-256 `sha256:25ed09352366c67d55670c993019b91b310d636370b3deaf787d8eee40b43c74`; `No Video State` node `6007:57867`, `sha256:58c1c1c2d5422d9ac6c56f0e12c518dcb6a5537f3ef3066510821778b9496d13`; `On Hover` node `6007:57830`, `sha256:57a6058c132fb82a6263ac9345d29e647e602f36e79d2b95e53e81299ac2a77f`; live-session hover `6007:87174`, `sha256:530df9bb0f26ac29982391f8df544de37844c9ebe0c977e375607bdf1b89ea58`. Dataset `100ms-2026-11-24-002`, file key `lCvn1rB7IdRchqAuEatJJp`.

- **Viewport & Geometry:** Each target frame is 1512×982 desktop. Use dark full-viewport background; top and bottom desktop bars use 24px padding, 24px inter-control gaps, 16px tile gap, 16px tile radius, and the central tile area spans between the bars. Preserve the captured alignment, hover states, no-video fallback, and joined-session transition.

- **Theme Tokens:** Inter; semibold 16/24 with 0.5px tracking for buttons, regular 14/20 and 16/24 body text, semibold 34/40 headings. Use background `#0b0e15`, dim surface `#11131a`, brighter surface `#2e3038`, bright border `#272a31`, primary bright `#538dff`, purple `#7e47eb`, high text `#eff0fa`, medium text `#c5c6d0`, error `#c74e5b` and no-video error accent `#eb4747`; controls are 8px radius and session tiles 16px radius.

- **Copy & Visual States:** The Join frame is the normal action state; On Hover supplies hover treatment; No Video State supplies the camera-off fallback. Use exact captured copy where present, including `Join`, `Record`, and the control-bar labels. The API/UC owns failure messages and recovery semantics; keep preview values on failure. Loading disables Join and prevents duplicate submits.

- **Embedded Graphics:** Use the frozen node asset maps and inline their referenced SVG markup or equivalent CSS geometry in the component. Required visible icon families include microphone, camera/video, device selector, overflow, people, record, leave/end, and session controls; preserve the frozen asset hashes from the node asset maps and do not reference dataset files at runtime.

**Implementation Notes:**

Implement the embedded desktop specification with existing project components and tokens. UC-backed controls are functional; design-only session controls remain visual. If a required UC control is absent from a captured frame, add the smallest design-consistent control and document the mapping in code comments.

## Prompt C: Client Data & Action Flow

> **Scope:** Connect the join-preview component to `POST /api/v1/sessions/{sessionId}/participants` and `GET /api/v1/sessions/{sessionId}/state`.

Continue working on the UC-02 join-preview component. Use the existing API client and state/router conventions. Track `displayName`, microphone/camera booleans, nullable device IDs, nullable virtual background ID, `isJoining`, and the recovery error state.

**Outgoing Request:**

Send the exact API body fields and values from the current preview state. Generate one opaque Idempotency-Key per user command and reuse it for retries of that command; send the existing Bearer session token and JSON content type.

**Success Contract:**

Read `data.participant`, `data.session`, `data.stream`, `data.media`, and `data.view` from the normalized 201 response. On success, store the returned participant/media/view/session state, render the active session and participant tile, and refresh/read session state through `GET /api/v1/sessions/{sessionId}/state` using the existing client conventions. The tile must reflect returned identity and effective media state, not only local preview values.

## Prompt D: Input Guards, Loading & Errors

> **Scope:** Complete client-side validation, loading state, and recovery handling.

Refine the join submission function in the UC-02 preview component.

**Pending / Busy:**

When `isJoining` is true, disable Join, show the existing project spinner/loading treatment, and prevent duplicate submissions.

**Failure Feedback:**

For any declared 400/401/403/404/409/422/503 response or transport failure, display the normalized source message using the existing error component, preserve all preview selections and allow recovery. Do not navigate to the joined session unless the 201 response is complete.

**Client Pre-Checks:**

Before calling the join API, trim the display name and require 1–50 characters; require boolean microphone and camera state; permit nullable device and virtual-background IDs. Do not submit when validation fails. Backend validation remains authoritative.

## Prompt E: Domain Rules & Constraints

> **Scope:** Enforce all frozen Business Rules accurately across frontend and backend trust boundaries.

### Business Rule: BR-JS-01
- **Title & Kind:** Trusted Join Principal · natural language precondition
- **Specification:** The request must be authenticated, command.sessionId and command.principalId must match the authenticated RequestContext, and a Principal record must exist matching both command.principalId and command.userId. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend · source-backed authentication/authorization error; preserve existing status/message · Trace: API-SESSION-JOIN authentication and UC-02 BF-1.2

### Business Rule: BR-JS-02
- **Title & Kind:** Target Session · natural language precondition
- **Specification:** The command sessionId must match the target session ID, and the session status must not be ENDED. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend/database · source-backed unavailable/rejected session error · Trace: API-SESSION-JOIN path.sessionId and UC-02 EF-1

### Business Rule: BR-JS-03
- **Title & Kind:** Command Key · natural language precondition
- **Specification:** The command idempotencyKey must be non-null and contain at least one non-whitespace character after trimming. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend · source-backed rejected command error · Trace: API-SESSION-JOIN headers.Idempotency-Key

### Business Rule: BR-JS-04
- **Title & Kind:** Name · natural language precondition
- **Specification:** The displayName must be non-null and have a trimmed length between 1 and 50 characters inclusive (preserving internal whitespace). (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** frontend and backend · client validation; backend rejected command when bypassed · Trace: API-SESSION-JOIN body.displayName and UC-02 BF-1.1

### Business Rule: BR-JS-05
- **Title & Kind:** No Duplicate Membership · natural language precondition
- **Specification:** No participant in the target session with the same principalId may already have status JOINED. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend/database · source-backed conflict error with no domain effects · Trace: UC-02 EF-1

### Business Rule: BR-JS-06
- **Title & Kind:** Capacity · natural language precondition
- **Specification:** Before joining, the number of JOINED participants must be strictly below 100 for VIDEO_CONFERENCE sessions and strictly below 1000 for LIVE_STREAM sessions. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend/database · source-backed conflict/rejected command error · Trace: UC-02 EF-1 and BR-JS-19

### Business Rule: BR-JS-07
- **Title & Kind:** Created Identity · natural language postcondition
- **Specification:** Joining creates one new Participant record with a non-null generated ID bound to command.sessionId, command.principalId, and command.userId. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend/database · atomic transaction failure; no partial domain state · Trace: API-SESSION-JOIN success data.participant

### Business Rule: BR-JS-08
- **Title & Kind:** Joined Participant · natural language postcondition
- **Specification:** The newly created participant has status JOINED, displayName equal to the trimmed input name, a non-null joinedAt timestamp, leftAt set to null, version initialized to 1, and is appended to session.participants. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend/database · atomic transaction failure; no partial domain state · Trace: UC-02 BF-1.3

### Business Rule: BR-JS-09
- **Title & Kind:** Exclusive Role · natural language postcondition
- **Specification:** The participant role is assigned as HOST when command.principalId equals session.designatedHostPrincipalId; otherwise VIEWER for LIVE_STREAM sessions and BROADCASTER for VIDEO_CONFERENCE sessions. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend · atomic transaction failure · Trace: UC-02 BF-1.3 and returned participant

### Business Rule: BR-JS-10
- **Title & Kind:** Effective Media · natural language postcondition
- **Specification:** microphoneEnabled and cameraEnabled are enabled only when the assigned role is not VIEWER and the corresponding requested flag in the join command is true. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend and frontend · returned effective state is authoritative · Trace: API-SESSION-JOIN media fields and UC-02 POST-2

### Business Rule: BR-JS-11
- **Title & Kind:** Host Opens Session · natural language postcondition
- **Specification:** If the joined participant is assigned role HOST, session.hostParticipantId is updated to the new participant ID and session.status becomes LIVE; otherwise both remain unchanged. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend/database · atomic transaction failure · Trace: UC-02 BF-1.3

### Business Rule: BR-JS-12
- **Title & Kind:** Draft Background · natural language precondition
- **Specification:** command.virtualBackgroundId must either be null or reference an existing VirtualBackground record whose active flag is true. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** frontend and backend · source-backed rejected command error · Trace: API-SESSION-JOIN body.virtualBackgroundId

### Business Rule: BR-JS-13
- **Title & Kind:** Initialize Preferences · natural language postcondition
- **Specification:** Joining creates one new MediaPreference for the participant using the requested audio/video/speaker device IDs and virtualBackgroundId with a non-null updatedAt, plus one new ViewPreference initialized to EQUAL_PROMINENCE layout, null focusedParticipantId, null sidePanel, pictureInPicture false, and a non-null updatedAt. (Scope: `SessionJoinService::join(command: JoinCommand, session: Session): Participant`)
- **Enforcement & Failure:** backend/database · atomic transaction failure · Trace: API-SESSION-JOIN success data.media/data.view

### Business Rule: BR-JS-14
- **Title & Kind:** Gateway Identity And Transaction · natural language precondition
- **Specification:** MutationGateway requires an authenticated RequestContext matching command.principalId and command.sessionId, command.sessionId equal to session.id, a transaction locking session.id at SERIALIZABLE isolation with atomic commit enabled, and a non-null non-blank trimmed idempotencyKey. (Scope: `MutationGateway::execute(command: MutationEnvelope, session: Session): MutationReceipt`)
- **Enforcement & Failure:** backend/database · reject before dispatch or roll back atomically · Trace: UC-02 Notes and API-SESSION-JOIN

### Business Rule: BR-JS-15
- **Title & Kind:** Replay Or Dispatch · natural language postcondition
- **Specification:** If a non-expired IdempotencyRecord (expiresAt later than transaction time) already exists for the same principal, session, operation, and idempotencyKey, the gateway skips dispatch (dispatchCount = 0) and leaves session.version unchanged—returning COMPLETED with the stored responseReference if payloadHash matches or REJECTED if it differs. Otherwise it dispatches once (dispatchCount = 1) and increments session.version by 1 only when completed. (Scope: `MutationGateway::execute(command: MutationEnvelope, session: Session): MutationReceipt`)
- **Enforcement & Failure:** backend/database · replay stored response or reject mismatched payload without dispatch · Trace: API-SESSION-JOIN headers.Idempotency-Key

### Business Rule: BR-JS-16
- **Title & Kind:** Persist Receipt · natural language postcondition
- **Specification:** Whenever a newly dispatched command (dispatchCount = 1) completes (outcome = COMPLETED), the gateway persists one IdempotencyRecord storing principalId, sessionId, operation, idempotencyKey, payloadHash, responseReference, completedAt, and expiresAt set to 24 hours after completedAt. (Scope: `MutationGateway::execute(command: MutationEnvelope, session: Session): MutationReceipt`)
- **Enforcement & Failure:** backend/database · atomic transaction failure · Trace: API-SESSION-JOIN idempotency behavior

### Business Rule: BR-JS-17
- **Title & Kind:** No Effects On Replay Or Rejection · natural language postcondition
- **Specification:** Whenever dispatchCount is 0 (replay) or outcome is REJECTED, the canonical domain snapshot of session.id (session and all session-owned domain rows, excluding the command journal and immutable response storage) must remain identical to its pre-execution state. (Scope: `MutationGateway::execute(command: MutationEnvelope, session: Session): MutationReceipt`)
- **Enforcement & Failure:** backend/database · preserve domain snapshot · Trace: UC-02 EF-1 and idempotency replay

### Business Rule: BR-JS-18
- **Title & Kind:** Session Participant Bindings · natural language invariant
- **Specification:** A session's participants collection matches all Participant records for its ID, all JOINED participants have unique principalId values, and at most one JOINED participant holds the HOST role. (Scope: `Session`)
- **Enforcement & Failure:** backend/database · reject/roll back invariant violation · Trace: UC-02 domain model

### Business Rule: BR-JS-19
- **Title & Kind:** Session Capacity Invariant · natural language invariant
- **Specification:** Across all JOINED participants, a VIDEO_CONFERENCE session holds at most 100 joined participants, while a LIVE_STREAM session holds at most 1000 joined participants and at most 10 non-VIEWER participants. (Scope: `Session`)
- **Enforcement & Failure:** backend/database · reject/roll back invariant violation · Trace: UC-02 capacity and session participant invariant

## Prompt F: Context & Precedence

> **Scope:** Use Prompts A–E with the approved UC-02/API contracts, configured database contract and existing source conventions. Keep `synchronize: false` and `migrationsRun: false`; do not edit schema or migrations. Use the embedded desktop Figma specification and asset hashes in Prompt B. Preserve the existing architecture, response envelope, error normalization, authentication, transaction, idempotency, and routing conventions. Requirements in this prompt take priority over existing conventions when they conflict; API/database contracts and frozen business rules remain authoritative across trust boundaries.

| Priority | Authority |
| :---: | :--- |
| 1 | Approved UC prompt requirements (Prompts A–E) |
| 2 | Pinned API contracts, DBML schema & project engineering rules |
| 3 | Embedded Prompt B design tokens, states & inline SVGs |
| 4 | Existing `finalsource/` architecture & patterns |
