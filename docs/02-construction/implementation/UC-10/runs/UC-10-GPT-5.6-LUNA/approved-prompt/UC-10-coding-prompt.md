---
artifact_type: business-coding-prompt
status: Approved
uc_id: UC-10
uc_name: "Send an Emoji Reaction"
generated_at: 2026-11-24T18:00:24+07:00
---

# [UC Spec Prompt] UC-10 — Send an Emoji Reaction

## Prompt A: Server Endpoint & Processing

> **Scope:** Build the API endpoint, business logic, validation, and server-side error handling.

Create `POST /api/v1/sessions/{sessionId}/reactions` in the existing sessions controller/service flow. The endpoint is protected by the existing Bearer session access token (registered or guest form) and requires authorization.

**Incoming Inputs:**

Headers: `Authorization: Bearer <session-access-token>`, `Content-Type: application/json`, and required opaque `Idempotency-Key`. Path parameter `sessionId` is a required UUID string. JSON body: `{ "reaction": "LIKE" | "CLAP" | "HEART" | "CELEBRATE" | "HAND" | "SURPRISE" }`.

Implement the flow in the existing sessions module and use the project’s `MutationGateway`, command dispatch, request identity/context, TypeORM/MySQL mappings, and migration conventions. Do not add a migration or change the schema.

**Server Processing & Logic:**

Implement `API-REACTION-CREATE` / `CollaborationService::sendReaction`. Resolve trusted principal, participant, and session context from the authenticated request; do not accept `participantId` from the client. Require the caller to be a joined participant in the target session, require the path session to equal the trusted session, and reject ended sessions. Validate the enum and require a non-blank trimmed idempotency key. Persist a new `reaction_events` row with a UUID identity, the target session, caller participant, reaction, current timestamp, and the next session sequence (`session.version@pre + 1`) using the existing transaction/concurrency conventions. Preserve idempotent command behavior for the same key. Participation and stage-request collections must remain unchanged.

**Success Contract:**

Return HTTP 201 with the existing envelope `{ "success": true, "message": "[source-defined message]", "data": { "reaction": <created reaction event> } }`; preserve source-defined fields and message semantics. The created representation includes `id`, `sessionId`, `participantId`, `reaction`, `createdAt`, and `sequence` according to the existing API/entity conventions.

**Failure Contract:**

Map malformed JSON/schema or invalid reaction to HTTP 400; rejected authentication to 401; unauthorized context or non-member access to 403; unavailable session/resource to 404; idempotency/concurrency conflict to 409; rejected command/business precondition to 422; and unavailable collaboration service to 503. Preserve the project’s status and message in `{ "success": false, "statusCode": <status>, "message": "<message>", "timestamp": "<ISO-8601>", "path": "/api/v1/sessions/{sessionId}/reactions" }`. Do not invent a new error taxonomy or architectural layer.

## Prompt B: Interface Layout & Design Tokens

> **Scope:** Build the user interface according to the frozen Figma design.

Create the reaction control/modal in the existing React 18 + TypeScript + Vite frontend, using the project’s current styling system and component conventions (do not add Tailwind). The control is part of the joined-session desktop interface.

The component MUST display:

- A desktop joined-session view with a dark video tile and existing top/bottom session control bars.
- A reaction action in the bottom control bar that opens the emoji-reaction choices.
- Six functional reaction choices mapped to `LIKE` (thumbs up), `CLAP` (applause), `HEART` (heart), `CELEBRATE` (celebration), `HAND` (raised hand), and `SURPRISE` (surprise), plus rendered reaction events over the session view.

- **Design Provenance:** Frozen dataset `100ms-2026-10-02-001`, page `6007:55138`. Primary frame `Reactions`, node `6007:58047`, native-design SHA-256 `30bcdce97b7544258a11a1ae28894db17379cade1ff5adca45b1de260eddc4a2`. Supporting section `Emoji Reactions`, node `6007:58039`; its relevant child frame is `Reactions` node `6007:58047`. The modal instance is `Emoji Reactions Modal` node `6007:58046`. Use the frame and node evidence as the visual source; do not read dataset files at runtime.

- **Viewport & Geometry:** Desktop-only scope at 1512 × 982. Top bar is 96px high with 24px padding. Bottom bar is 96px high at y=886 with 24px padding. Video tile area is x=24, y=96, width=1464, height=790, with 16px radius and dark surface. Reaction event examples are positioned over the tile: `🎉` at x=168/y=803 with 78×64, `😍` at x=290/y=709 with 56×64, and `😂` at x=196/y=580 with 78×64. Each event uses an emoji above a name chip. The modal instance is 264×144 at x=657/y=758 in the supporting 1-peer composition. Use existing responsive/container conventions outside this desktop target; do not invent mobile behavior.

- **Theme Tokens:** Background dim `#000000`; video/surface dim `#11131a`; brighter control surface `#2e3038`; bright border `#272a31`; primary bright `#538dff`; high on-surface `#eff0fa`; base white `#ffffff`; error `#c74e5b`; 64% scrim `rgba(0,0,0,0.64)`. Inter typography: semibold 16px/24px, 0.5px tracking for desktop buttons; semibold 34px/40px, 0.25px for avatar initials; regular 14px/20px, 0.25px for name tags; regular 12px/16px, 0.4px for reaction name chips. Control radius 8px; tile radius 16px; reaction name chips radius 8px. Buttons use 8px padding and 32px icons; reaction event emoji uses 56px visual text with 32px line height.

- **Copy & Visual States:** Exact visible copy from the design includes `Record`, `Rita B`, `Joy Banks`, and `You`; preserve existing session-control copy where already implemented. Opening the reaction control presents the available choices without leaving the session. Closing it without selection restores session controls. Selected choices enter loading/disabled state while the command is pending; the modal remains available on failure and the returned failure notice is shown without closing the session. Successful created events render in the session view with the participant display name. Use accessible labels, including `Send reaction`, and keyboard/focus behavior consistent with existing controls.

- **Embedded Graphics:** For the reaction trigger, embed the frozen 24×24 `Outline/Emoji` SVG below (do not use a runtime dataset path):

```svg
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M4.63636 12C4.63636 7.93318 7.93318 4.63636 12 4.63636C16.0668 4.63636 19.3636 7.93318 19.3636 12C19.3636 16.0668 16.0668 19.3636 12 19.3636C7.93318 19.3636 4.63636 16.9706 4.63636 12ZM12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3ZM8.23633 12.9818C8.59669 12.7115 9.10743 12.7835 9.37922 13.142L9.38301 13.1469C9.38788 13.153 9.39714 13.1645 9.41068 13.1807C9.4378 13.213 9.48176 13.2634 9.54168 13.3259C9.6622 13.4517 9.84329 13.6223 10.0778 13.7928C10.5499 14.1362 11.2027 14.4545 12 14.4545C12.7973 14.4545 13.45 14.1362 13.9221 13.7928C14.1566 13.6223 14.3377 13.4517 14.4583 13.3259C14.5182 13.2634 14.562 13.213 14.5893 13.1807C14.6028 13.1645 14.612 13.153 14.6169 13.1469L14.6207 13.142C14.8925 12.7835 15.4032 12.7115 15.7636 12.9818C16.1251 13.2529 16.1983 13.7658 15.9272 14.1273L15.2727 13.6363C15.9272 14.1273 15.927 14.1275 15.9268 14.1278L15.9264 14.1284L15.9255 14.1296L15.9232 14.1326L15.9173 14.1403L15.8999 14.1626C15.8858 14.1804 15.8667 14.204 15.8427 14.2326C15.7947 14.2898 15.7268 14.3673 15.6397 14.4581C15.4662 14.6392 15.2126 14.8777 14.8846 15.1162C14.2317 15.591 13.2481 16.0909 12 16.0909C10.7518 16.0909 9.76819 15.591 9.11533 15.1162C8.78732 14.8777 8.53376 14.6392 8.36024 14.4581C8.27315 14.3671 8.20524 14.2898 8.15726 14.2326C8.13324 14.204 8.11414 14.1804 8.10003 14.1626L8.0826 14.1403L8.07671 14.1326L8.07446 14.1296L8.07352 14.1284L8.07309 14.1278C8.07289 14.1275 8.07269 14.1273 8.72724 13.6363L8.07269 14.1273C7.80157 13.7658 7.87484 13.2529 8.23633 12.9818ZM8.72729 9.54547C8.72729 9.0936 9.0936 8.72729 9.54547 8.72729H9.55365C10.0055 8.72729 10.3718 9.0936 10.3718 9.54547C10.3718 9.99734 10.0055 10.3637 9.55365 10.3637H9.54547C9.0936 10.3637 8.72729 9.99734 8.72729 9.54547ZM14.4545 8.72729C14.0027 8.72729 13.6364 9.0936 13.6364 9.54547C13.6364 9.99734 14.0027 10.3637 14.4545 10.3637H14.4627C14.9146 10.3637 15.2809 9.99734 15.2809 9.54547 14.9146 10.3637 14.4545 10.3637Z" fill="#C5C6D0"/></svg>
```

Use emoji glyphs or pure CSS for the six reaction visuals; do not introduce external image dependencies. Existing non-reaction controls remain governed by their current source implementation.

## Prompt C: Client Data & Action Flow

> **Scope:** Connect the reaction component to `POST /api/v1/sessions/{sessionId}/reactions` and `GET /api/v1/sessions/{sessionId}/state`.

Continue working in the existing session UI and API module. Add typed reaction event/enum definitions and an API helper alongside `readSessionState`, using the existing Axios client. The helper sends `Authorization`, `Content-Type: application/json`, and a fresh opaque `Idempotency-Key`; encode `sessionId` in the path and send `{ reaction }`.

On session-state load/refresh, consume `data.reactions` and `data.nextReactionCursor`; preserve the existing cursor protocol. On a successful 201 response, read `data.reaction`, append/render the created event, and retain the session without navigation. Map display names as specified by the returned participant/session data and the existing frontend conventions. Do not trust client-controlled participant identity.

## Prompt D: Input Guards, Loading & Errors

> **Scope:** Complete client-side validation, loading state, and error handling.

The reaction action is valid only when the joined-session context has a session ID and access token and the selected value is one of `LIKE`, `CLAP`, `HEART`, `CELEBRATE`, `HAND`, or `SURPRISE`. Do not call the API for an absent/invalid selection. Close the chooser after a successful submission; restore session controls when the user closes it without selecting.

While the selected-reaction request is pending, disable all reaction choices and prevent duplicate submissions. Keep the session visible and show a compact loading indication consistent with existing controls. On HTTP 400/401/403/404/409/422/503 or a transport failure, preserve the chooser/session, display the returned API message when present, and provide the project’s existing fallback only when no message is available. Put validation feedback adjacent to the chooser/action and the failure notice in the chooser or existing session-status notice region. Preserve focus and keyboard accessibility.

## Prompt E: Domain Rules & Constraints

> **Scope:** Enforce all frozen Business Rules accurately across frontend and backend trust boundaries.

### Business Rule: BR-SER-01
- **Title & Kind:** Authenticated Membership · natural language precondition
- **Specification:** Sending an emoji reaction requires an authenticated RequestContext matching command.sessionId and command.participantId, backed by a JOINED Participant matching participantId, principalId, and sessionId. (Scope: `CollaborationService::sendReaction(command: ReactionCommand, session: Session): ReactionEvent`)
- **Enforcement & Failure:** backend · Reject the protected command using the existing authentication/authorization error mapping; do not persist an event. · Trace: UC-10 PRE-1, BF-1.4–BF-1.5, API-REACTION-CREATE authorization.

### Business Rule: BR-SER-02
- **Title & Kind:** Target Session · natural language precondition
- **Specification:** command.sessionId must match the target session.id and the session status must not be ENDED. (Scope: `CollaborationService::sendReaction(command: ReactionCommand, session: Session): ReactionEvent`)
- **Enforcement & Failure:** backend · Reject a mismatched or ended-session command without persistence. · Trace: UC-10 PRE-1, API-REACTION-CREATE path/session authorization.

### Business Rule: BR-SER-03
- **Title & Kind:** Command Key · natural language precondition
- **Specification:** command.idempotencyKey must be non-null and contain at least one non-whitespace character after trimming. (Scope: `CollaborationService::sendReaction(command: ReactionCommand, session: Session): ReactionEvent`)
- **Enforcement & Failure:** backend and frontend request construction · Reject a missing or blank idempotency key; do not submit a duplicate/unsafe command. · Trace: API-REACTION-CREATE `headers.Idempotency-Key`, BF-1.4.

### Business Rule: BR-SER-04
- **Title & Kind:** Created Identity · natural language postcondition
- **Specification:** Sending a reaction persists one new ReactionEvent with a non-null generated ID bound to command.sessionId and command.participantId. (Scope: `CollaborationService::sendReaction(command: ReactionCommand, session: Session): ReactionEvent`)
- **Enforcement & Failure:** backend and database · A successful response must contain the newly created event identity and trusted command/session ownership. · Trace: BF-1.5–BF-1.6, reaction_events schema.

### Business Rule: BR-SER-05
- **Title & Kind:** Reaction Value · natural language postcondition
- **Specification:** The persisted ReactionEvent records reaction equal to command.reaction, a non-null createdAt timestamp, and sequence equal to session.version@pre + 1. (Scope: `CollaborationService::sendReaction(command: ReactionCommand, session: Session): ReactionEvent`)
- **Enforcement & Failure:** backend and database · Persist and return the requested enum, non-null creation time, and next session sequence atomically. · Trace: API-REACTION-CREATE success, reaction_events schema, BF-1.5.

### Business Rule: BR-SER-06
- **Title & Kind:** Participation Unaffected · natural language postcondition
- **Specification:** Sending a reaction must not create, modify, or delete any Participant records. (Scope: `CollaborationService::sendReaction(command: ReactionCommand, session: Session): ReactionEvent`)
- **Enforcement & Failure:** backend and database · Reaction creation must not modify participant records or membership state. · Trace: UC-10 Notes and BF-1.5.

### Business Rule: BR-SER-07
- **Title & Kind:** No Implicit Stage Request · natural language postcondition
- **Specification:** Sending a reaction must not create, modify, or delete any StageRequest records. (Scope: `CollaborationService::sendReaction(command: ReactionCommand, session: Session): ReactionEvent`)
- **Enforcement & Failure:** backend and database · Reaction creation must not create or alter stage requests. · Trace: UC-10 Notes and BF-1.5.

## Prompt F: Context & Precedence

> **Scope:** Use Prompts A–E with the existing React 18/TypeScript/Vite and NestJS/TypeORM/MySQL source conventions, the approved schema at migration head `InitialSchema1792195200000`, frozen contracts `API-REACTION-CREATE` and `API-SESSION-STATE`, and the embedded desktop Figma specification in Prompt B. Preserve `synchronize: false`, `migrationsRun: false`, existing response envelopes, trusted request context, idempotency, transaction/concurrency behavior, and the existing API client. Implement only UC-10 behavior in the current working source; do not change migrations, DBML, or unrelated use cases.

| Priority | Authority |
| :---: | :--- |
| 1 | Approved UC prompt requirements (Prompts A–E) |
| 2 | Pinned API contracts, DBML schema & project engineering rules |
| 3 | Embedded Prompt B design tokens, states & inline SVGs |
| 4 | Existing `finalsource/` architecture & patterns |
