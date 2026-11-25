---
artifact_type: business-coding-prompt
status: Approved
uc_id: UC-09
uc_name: Send a Chat Message
generated_at: 2026-11-24T17:22:00+07:00
---

# [UC Spec Prompt] UC-09 — Send a Chat Message

## Prompt A: Server Endpoint & Processing

> **Scope:** Implement server endpoints, domain validation, persistence, and error contracts for this use case.

Implement the protected endpoints in the existing sessions module using the current NestJS/TypeORM/MySQL conventions and MutationGateway/API command-dispatch architecture.

**Create message:**

Create `POST /api/v1/sessions/{sessionId}/chat/messages` in the existing backend entry point. Require a Bearer session access token, `Content-Type: application/json`, and non-empty `Idempotency-Key`. `sessionId` is a UUID path parameter and the JSON body is a string named `body` in the contract representation. Resolve principal, participant, and session from the request context; never trust client-supplied sender identity.

Run the send-message command transactionally against the existing `sessions`, `participants`, `chat_messages`, `idempotency_records`, and `idempotency_responses` mappings. Require an authenticated joined participant whose principal and session match the trusted request context; require the target session to match and not be `ENDED`; trim the message body and reject null/blank or over-1000-character values; require a trimmed idempotency key. Serialize the session update/message sequence allocation so `sequence` is `session.version@pre + 1`, then persist the trimmed body, session, sender participant, and timestamp. Reuse the established idempotency response replay and payload-conflict behavior.

Return HTTP 201 with the existing normalized envelope `{ "success": true, "message": "...", "data": { "message": <Message> } }`, preserving source-defined message fields and the existing exception filter. Map malformed input to 400, rejected authentication to 401, invalid membership/context to 403, missing session to 404, idempotency/concurrency conflict or ended-session conflict to 409, rule rejection to 422, and unavailable collaboration/database service to 503. Do not invent status text where the contract leaves it unspecified.

**List messages:**

Create `GET /api/v1/sessions/{sessionId}/chat/messages` with Bearer session access-token authentication and required authorization. Accept optional URI-encoded opaque `cursor` and integer `pageSize` (default 50). Require the trusted context to identify a joined participant in the requested session and reject an ended/mismatched session. Validate `pageSize > 0 && pageSize <= 50`; validate a signed, decoded, session-bound cursor for collection `messages`. Query `chat_messages` in ascending `sequence` order and return HTTP 200 with `{ "success": true, "message": "...", "data": { "items": [...], "nextCursor": ... } }`; include `nextCursor` even for an empty page. Use the existing source error envelope and 400/401/403/404/503 mappings.

## Prompt B: Interface Layout & Design Tokens

> **Scope:** Build the UI layout matching the embedded desktop Figma tokens, states, and inline graphics.

Implement the chat panel in the existing React 18 + TypeScript + Vite application and its current styling system. The UC requires the session chat panel, history, message entry, Send action, append-on-success, close behavior, loading, and failure notice with entered text preserved.

Target frame: `1 peer`, node `6007:96540`, dataset `100ms-2026-11-24-002`, native-design SHA-256 `sha256:3830118b7ca27c4fbaeee5fcccc0ac4496f23e70a3b2fcfdc0578134ff00c597` (desktop layout, 1512x982). The embedded design uses the `Chat/Desktop/Panel` component at 400px wide and 790px high, right-side placement, dark surface, 24px internal padding, 16px gaps, and 16px radius. Header is a two-option segmented control with active `Chat`, inactive `Participants`, and a 24px close control. The empty state reads `Start a conversation` and `There are no messages here yet. Start a conversation by sending a message.`

Use the exact visible copy `To`, `Everyone`, and `Send a message...`; retain the role dropdown as the design control and keep it visual unless an existing source behavior defines it. The message input is a dark rounded 8px field with 16px horizontal and 12px vertical padding, placeholder color `#8f9099`, and 24px emoji/send controls. Use Inter: regular 14px/20px with 0.25px tracking for body/placeholder, semibold 14px/20px for tabs, semibold 24px/32px for the empty heading, and colors `#11131a`, `#191b23`, `#272a31`, `#eff0fa`, `#c5c6d0`, `#8f9099`, and primary `#2572ed` as shown. Desktop-only scope is authorized by this target frame; preserve the existing session layout around the panel.

Use inline SVG or pure CSS equivalents for close, people, chevron, emoji, and send icons; do not reference Figma URLs or dataset files at runtime. The design asset-map provenance includes `sha256:81266674d0d286f769ba016ce096d87632cc4b823f1801bb58ec549b9bf20926`, `sha256:361b2362fedca038aa04d3d7c8a2e21897f4b89856425d8649b4690d7769ddea`, `sha256:e5a3493f7bf6f70b15609f65d59383d669029b821884b5f946c970fbd0ce9858`, and `sha256:c08760179d789942d91487f5d9a5c96614fcecef39c0f5c9dde33e2f40e66b8e`; convert their required icon shapes to the project’s existing inline icon convention or pure CSS.

## Prompt C: Client Data & Action Flow

> **Scope:** Connect client state and user triggers to the API/local flow and post-action updates.

Continue the existing session view component and use its current API client/request approach. When the panel opens, call `GET /api/v1/sessions/{sessionId}/chat/messages?pageSize=50` with the session access token. Store `items`, `nextCursor`, draft body, loading state, and error state locally in the component or the established session state boundary.

On Send, trim the draft for validation, preserve the original entered text until success, generate one opaque idempotency key per command attempt, and call `POST /api/v1/sessions/{sessionId}/chat/messages` with `Content-Type: application/json`, `Authorization`, `Idempotency-Key`, and the JSON-string body. On HTTP 201, read `data.message`, append it in sequence order, clear the draft, and keep the conversation scrolled to the newest visible message. On close, restore the session layout. Do not add a second API abstraction or new dependency.

## Prompt D: Input Guards, Loading & Errors

> **Scope:** Enforce client pre-checks, busy locks, and non-destructive failure feedback.

Disable Send while a create request is pending and prevent duplicate submissions. Show the existing project loading treatment on the Send control. Before the request, reject an empty trimmed body and a trimmed body longer than 1000 characters; show the validation message adjacent to the input and do not call the API. For API, browser, or local-operation failure, show a failure notice in the chat panel, preserve the entered text, and allow retry. Preserve the backend’s normalized error message when available; otherwise use the existing generic request-error handling. Treat malformed history/cursor responses as an error state without discarding the draft.

## Prompt E: Domain Rules & Constraints

> **Scope:** Enforce all frozen Business Rules accurately across frontend and backend trust boundaries.

### Business Rule: BR-SCM-01
- **Title & Kind:** Authenticated Membership · natural language precondition
- **Specification:** Sending a chat message requires an authenticated RequestContext matching command.sessionId and command.senderParticipantId, backed by a JOINED Participant matching senderParticipantId, principalId, and sessionId. (Scope: `CollaborationService::sendMessage(command: ChatCommand, session: Session): ChatMessage`)
- **Enforcement & Failure:** backend · source-defined authorization failure; unresolved exact message · Trace: UC-09 BF-1.3–BF-1.5; API-CHAT-MESSAGE-CREATE authorization

### Business Rule: BR-SCM-02
- **Title & Kind:** Target Session · natural language precondition
- **Specification:** command.sessionId must match the target session.id and the session status must not be ENDED. (Scope: `CollaborationService::sendMessage(command: ChatCommand, session: Session): ChatMessage`)
- **Enforcement & Failure:** backend · source-defined session conflict; unresolved exact message · Trace: API-CHAT-MESSAGE-CREATE HTTP 409

### Business Rule: BR-SCM-03
- **Title & Kind:** Command Key · natural language precondition
- **Specification:** command.idempotencyKey must be non-null and contain at least one non-whitespace character after trimming. (Scope: `CollaborationService::sendMessage(command: ChatCommand, session: Session): ChatMessage`)
- **Enforcement & Failure:** backend · source-defined validation failure; unresolved exact message · Trace: API-CHAT-MESSAGE-CREATE headers.Idempotency-Key

### Business Rule: BR-SCM-04
- **Title & Kind:** Message Body · natural language precondition
- **Specification:** command.body must be non-null and have a trimmed length between 1 and 1000 characters inclusive (preserving internal whitespace). (Scope: `CollaborationService::sendMessage(command: ChatCommand, session: Session): ChatMessage`)
- **Enforcement & Failure:** frontend and backend · client validation; backend rule rejection HTTP 422 · Trace: UC-09 BF-1.3–BF-1.5; API body

### Business Rule: BR-SCM-05
- **Title & Kind:** Created Identity · natural language postcondition
- **Specification:** Sending creates one new ChatMessage record with a non-null generated ID bound to command.sessionId and command.senderParticipantId. (Scope: `CollaborationService::sendMessage(command: ChatCommand, session: Session): ChatMessage`)
- **Enforcement & Failure:** backend and database · do not return a created message unless persisted with the command session and sender · Trace: API-CHAT-MESSAGE-CREATE success data.message

### Business Rule: BR-SCM-06
- **Title & Kind:** Message Value · natural language postcondition
- **Specification:** The persisted ChatMessage stores body equal to the trimmed command.body, a non-null sentAt timestamp, and sequence equal to session.version@pre + 1. (Scope: `CollaborationService::sendMessage(command: ChatCommand, session: Session): ChatMessage`)
- **Enforcement & Failure:** backend and database · transactional failure; no partial message result · Trace: schema chat_messages; UC-09 BF-1.5–BF-1.6

### Business Rule: BR-SCM-07
- **Title & Kind:** Authenticated Membership · natural language precondition
- **Specification:** Listing chat messages requires an authenticated RequestContext matching query.sessionId and query.requesterParticipantId, backed by a JOINED Participant matching requesterParticipantId, principalId, and sessionId. (Scope: `CollaborationService::listMessages(query: MessageQuery, session: Session): MessagePage`)
- **Enforcement & Failure:** backend · source-defined authorization failure; unresolved exact message · Trace: API-CHAT-MESSAGE-LIST authorization

### Business Rule: BR-SCM-08
- **Title & Kind:** Message Page Input · natural language precondition
- **Specification:** query.sessionId must match session.id, session.status must not be ENDED, query.pageSize must be between 1 and 50 inclusive, and any supplied cursor must be a valid signed cursor bound to session.id and the 'messages' collection. (Scope: `CollaborationService::listMessages(query: MessageQuery, session: Session): MessagePage`)
- **Enforcement & Failure:** backend · malformed page input HTTP 400 or unavailable session HTTP 404 according to the API contract · Trace: API-CHAT-MESSAGE-LIST query.cursor/query.pageSize

### Business Rule: BR-SCM-09
- **Title & Kind:** Message History · natural language postcondition
- **Specification:** Listing messages returns the ascending-sequence MessagePage for session.id up to query.pageSize items, where every message belongs to session.id. (Scope: `CollaborationService::listMessages(query: MessageQuery, session: Session): MessagePage`)
- **Enforcement & Failure:** backend and database · return only the session-bound ascending message page and continuation token · Trace: UC-09 BF-1.2; API-CHAT-MESSAGE-LIST success data

## Prompt F: Context & Precedence

> **Scope:** Use this prompt with the existing project rules, manifests/lockfiles, approved database contract, API contracts, embedded Figma specification in Prompt B, and existing source conventions. Requirements in this prompt take priority over conventions; do not alter schema, migrations, authentication semantics, or introduce dependencies. Backend enforcement remains authoritative across trust boundaries, while frontend validation is for user experience.

| Priority | Authority |
| :---: | :--- |
| 1 | Approved UC prompt requirements (Prompts A–E) |
| 2 | Pinned API contracts, DBML schema & project engineering rules |
| 3 | Embedded Prompt B design tokens, states & inline SVGs |
| 4 | Existing `finalsource/` architecture & patterns |
