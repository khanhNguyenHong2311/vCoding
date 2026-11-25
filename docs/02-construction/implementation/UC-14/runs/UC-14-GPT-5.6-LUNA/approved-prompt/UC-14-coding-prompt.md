---
artifact_type: business-coding-prompt
status: Approved
uc_id: UC-14
uc_name: "Change Session Layout"
generated_at: 2026-11-25T22:45:00+07:00
---

# [UC Spec Prompt] UC-14 — Change Session Layout

## Prompt A: Server Endpoint & Processing

> **Scope:** Build the API endpoint, business logic, validation, and server-side error handling.

Create `PATCH /api/v1/sessions/{sessionId}/participants/{participantId}/preferences` in `finalsource/be/src/modules/sessions/sessions.controller.ts`, using `SessionsService`/`PreferenceService.update` conventions and the existing protected session-auth guard. The endpoint requires a Bearer session access token and `Idempotency-Key`; it must authorize that the token session, participant, and principal correspond.

Accept a JSON field-presence patch containing nullable string fields `microphoneDeviceId`, `cameraDeviceId`, `speakerDeviceId`, `virtualBackgroundId`, `focusedParticipantId`, and `sidePanel`; enum `layout` with `EQUAL_PROMINENCE`, `SIDEBAR`, `PRESENTER`; and boolean `pictureInPicture`. Preserve omitted fields. `sidePanel` may be null, `CHAT`, `PARTICIPANTS`, or `SETTINGS`.

Implement the update transactionally against the existing `view_preferences` and `media_preferences` tables in the pinned schema. Lock the participant/session preference rows as required by current transaction conventions, validate ownership and active participation, and preserve idempotency using the existing idempotency-record/response pattern. `PRESENTER` is valid only when the same session has an active `content_shares` row. A PiP-enabled result must clear `side_panel`; when PiP is false, a supplied side-panel value is applied and an omitted value retains the prior value. Return HTTP 200 with `{ "success": true, "message": "Session preferences updated successfully.", "data": { "media": MediaPreference, "view": ViewPreference, "sessionVersion": integer } }`.

Malformed JSON/schema is HTTP 400; rejected authentication is HTTP 401; invalid access context is HTTP 403; missing session/participant is HTTP 404; idempotency conflict or incompatible current state is HTTP 409; failed domain validation is HTTP 422; unavailable required service is HTTP 503. Preserve the project error envelope and source messages. Do not edit migrations, DBML, or schema settings.

## Prompt B: Interface Layout & Design Tokens

> **Scope:** Build the user interface according to the frozen desktop design.

Extend the joined-session interface in `finalsource/fe/src/App.tsx` with a view-controls menu and functional layout/PiP/side-panel controls. Desktop scope only: the UC names mobile frames, but the frozen dataset authorizes desktop capture only.

Target frames and provenance: dataset `100ms-2026-11-24-002`; required nodes `6007:96237`, `6007:96344`, `6007:96540`, `6007:96324`, `6007:87353`, `6007:87359`, `6007:77668`, `6007:77774`, `6007:77874`, `6007:78001`, `6007:58080`. The primary frame is `1 peer`, node `6007:96237`, viewport 1512x982. Layout references are the captured `-> Desktop / Layouts` frames: 1 peer, 9 Peers+, 2 Peers, Single Screenshare, and Screenshare without Chat. Use the native-design hashes recorded in each node's `metadata.json`/asset map as provenance when preserving the implementation; do not make the runtime read those files.

Use the captured dark session shell: black `#000000` dim background, brighter surface `#2e3038`, bright border `#272a31`, high text `#eff0fa`, medium text `#c5c6d0`, primary bright `#538dff`, error `#c74e5b`; Inter typography, 16px body, 24px line height, 0.5px tracking, 8px radius, 24px desktop shell padding, 8px/16px control gaps, and 32px icon boxes. Keep the top and bottom bars aligned to the captured desktop layout. View controls must expose the three layout names, side-panel choices, and `Enable Picture-in-Picture`; active, disabled, loading, and error states must use the same tokens.

Embed icons as inline SVG or pure CSS equivalents, with `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, and accessible labels: layout grid, sidebar, presenter/screen, chat, participants, settings, PiP, overflow, close, and error. Do not add external asset paths. Keep design-only controls visual; UC-required layout, PiP, and side-panel controls are functional.

## Prompt C: Client Data & Action Flow

> **Scope:** Connect the session view controls to the preference and state APIs.

Continue working on the joined-session component. On session load, call `GET /api/v1/sessions/{sessionId}/state` with the existing Bearer token and map `data.view` into local state. Implement a single `updateViewPreferences` function using the existing request helper and `PATCH /api/v1/sessions/{sessionId}/participants/{participantId}/preferences`; send only changed fields plus a fresh opaque `Idempotency-Key`, and include `Content-Type: application/json`.

For layout selection send `{ "layout": "EQUAL_PROMINENCE" | "SIDEBAR" | "PRESENTER" }`; for side panel send `{ "sidePanel": null | "CHAT" | "PARTICIPANTS" | "SETTINGS" }`; for PiP send `{ "pictureInPicture": boolean }`. Read the normalized response from `data.view`, update the rendered layout and panel, and retain `data.sessionVersion`. A successful PiP enable also clears the local side panel. Preserve the previous committed view until the response succeeds; on failure, restore it. Browser-local `requestPictureInPicture`/`exitPictureInPicture` may be used for the media element, but the server preference update remains authoritative.

## Prompt D: Input Guards, Loading & Errors

> **Scope:** Complete client-side validation, loading state, and error handling.

While a preference update is pending, disable the affected controls, prevent duplicate submissions, and show the existing session loading treatment. Do not optimistically replace the committed layout before a successful response. Keep the last successful layout/panel/PiP state when the request fails.

Display the normalized API message in the existing menu notice/error location. For PiP, show `Picture-in-Picture requires an active video stream.` when no active video is available and `Picture-in-Picture is unavailable right now.` when the browser operation is unsupported; do not issue the server update for those browser-local failures. For HTTP 400/401/403/404/409/422/503, show the returned message and retain the prior view. Refresh state through the existing session-state path after an authorization or conflict response when the session remains available.

Before calling the API, reject unsupported layout and side-panel values, reject non-boolean PiP values, and omit unchanged fields. Backend validation remains authoritative. Do not call the update operation when local validation fails.

## Prompt E: Domain Rules & Constraints

> **Scope:** Enforce all frozen Business Rules accurately across frontend and backend trust boundaries.

### Business Rule: BR-CSL-01
- **Title & Kind:** Non Null Layout And Pi P · natural language precondition
- **Specification:** Whenever layout presence is indicated (hasLayout), layout must not be null; whenever pictureInPicture presence is indicated (hasPictureInPicture), pictureInPicture must not be null. (Scope: `PreferenceService::update(command: PreferencePatch, media: MediaPreference, view: ViewPreference): PreferencesResult`)
- **Enforcement & Failure:** frontend and backend · Reject the command as HTTP 422 and retain the previous view; client validation prevents submission of invalid values. · Trace: UC-14 BF-1.3–BF-1.6; API-PREFERENCES-UPDATE request body.

### Business Rule: BR-CSL-02
- **Title & Kind:** Presenter Layout · natural language precondition
- **Specification:** Changing the layout to PRESENTER is allowed only when an ACTIVE ContentShare record exists in the target session. (Scope: `PreferenceService::update(command: PreferencePatch, media: MediaPreference, view: ViewPreference): PreferencesResult`)
- **Enforcement & Failure:** backend · Reject the command as HTTP 422 and retain the previous layout. · Trace: UC-14 BF-1.3–BF-1.6; API-PREFERENCES-UPDATE `layout` enum.

### Business Rule: BR-CSL-03
- **Title & Kind:** Panel Values · natural language precondition
- **Specification:** Whenever sidePanel presence is indicated (hasSidePanel), sidePanel must be null, 'CHAT', 'PARTICIPANTS', or 'SETTINGS'. (Scope: `PreferenceService::update(command: PreferencePatch, media: MediaPreference, view: ViewPreference): PreferencesResult`)
- **Enforcement & Failure:** frontend and backend · Reject the command as HTTP 422 and retain the previous panel. · Trace: UC-14 AF-2; API-PREFERENCES-UPDATE `sidePanel`.

### Business Rule: BR-CSL-04
- **Title & Kind:** Layout Patch · natural language postcondition
- **Specification:** After updating preferences, view.layout is updated to command.layout when hasLayout is true, or preserves its previous value otherwise. (Scope: `PreferenceService::update(command: PreferencePatch, media: MediaPreference, view: ViewPreference): PreferencesResult`)
- **Enforcement & Failure:** backend and frontend state reconciliation · On success return and render the patched or retained layout; on failure retain the prior layout. · Trace: UC-14 BF-1.3–BF-1.6.

### Business Rule: BR-CSL-05
- **Title & Kind:** Pi P Patch · natural language postcondition
- **Specification:** After updating preferences, view.pictureInPicture is updated to command.pictureInPicture when hasPictureInPicture is true, or preserves its previous value otherwise. (Scope: `PreferenceService::update(command: PreferencePatch, media: MediaPreference, view: ViewPreference): PreferencesResult`)
- **Enforcement & Failure:** backend and frontend state reconciliation · On success return and render the patched or retained PiP state; on failure retain the prior state. · Trace: UC-14 AF-1.

### Business Rule: BR-CSL-06
- **Title & Kind:** Pi P Clears Panel · natural language postcondition
- **Specification:** Whenever view.pictureInPicture becomes true after the update, view.sidePanel must be cleared to null. (Scope: `PreferenceService::update(command: PreferencePatch, media: MediaPreference, view: ViewPreference): PreferencesResult`)
- **Enforcement & Failure:** backend and frontend state reconciliation · A successful PiP-enabled response must have a null side panel and the client must close the panel. · Trace: UC-14 AF-1 and AF-2.

### Business Rule: BR-CSL-07
- **Title & Kind:** Panel Patch · natural language postcondition
- **Specification:** Whenever view.pictureInPicture is false after the update, view.sidePanel is set to command.sidePanel when hasSidePanel is true, or preserves its previous value otherwise. (Scope: `PreferenceService::update(command: PreferencePatch, media: MediaPreference, view: ViewPreference): PreferencesResult`)
- **Enforcement & Failure:** backend and frontend state reconciliation · When PiP is false, apply a supplied panel or retain the previous panel; on failure retain the previous panel. · Trace: UC-14 AF-2; API-PREFERENCES-UPDATE `sidePanel`.

## Prompt F: Context & Precedence

> **Scope:** Use this prompt with the frozen UC-14 specification, API-PREFERENCES-UPDATE, API-SESSION-STATE, pinned DBML/live schema, the existing NestJS/React source conventions, and the embedded desktop Figma specification in Prompt B. Preserve `synchronize: false`, `migrationsRun: false`, existing auth/error envelopes, transaction/idempotency conventions, and current API client patterns. Do not create tests, alter schema/migrations/DBML, add dependencies, or make mobile behavior claims. Priority is this prompt, then frozen API/database/project contracts, then the embedded desktop design specification and existing conventions.

| Priority | Authority |
| :---: | :--- |
| 1 | Approved UC prompt requirements (Prompts A–E) |
| 2 | Pinned API contracts, DBML schema & project engineering rules |
| 3 | Embedded Prompt B design tokens, states & inline SVGs |
| 4 | Existing `finalsource/` architecture & patterns |
