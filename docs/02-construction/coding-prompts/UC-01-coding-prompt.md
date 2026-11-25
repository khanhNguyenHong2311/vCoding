---
artifact_type: business-coding-prompt
status: Approved
uc_id: UC-01
uc_name: "Review Join Preview and Permissions"
generated_at: "2026-11-24T13:52:51+07:00"
---

# [UC Spec Prompt] UC-01 — Review Join Preview and Permissions

## Prompt A: Server Endpoint & Processing

> **Scope:** Implement server endpoints, domain validation, persistence, and error contracts for this use case.

This use case has no related API contracts. Do not create a backend endpoint, controller, DTO, persistence operation, or database mutation for preview preparation. The preview boundary is client-local; `participantKey` identifies local draft state and is not persisted session membership. The existing NestJS backend and MySQL schema remain unchanged.

## Prompt B: Interface Layout & Design Tokens

> **Scope:** Create a desktop-only React 18 + TypeScript + Vite + Tailwind CSS pre-join preview component in `finalsource/fe/src`, following the existing scaffold and styling conventions. Use local React state or the existing Zustand dependency only where it improves composition; do not add dependencies.

- **Design Provenance:** Use the checksum-valid frozen dataset version `100ms-2026-11-24-002`. The unambiguous UC-01 coverage is desktop-only and uses these required frames:

- `A/V Muted`, node `6007:51246`, native-design SHA-256: `sha256:6d3b0dd1a3cd07f03cbdfd43909ec24f301a9a7cdf9a5f9b5d8049a6c665264f`.
- `Permission Denied Dialog`, node `6007:51266`, native-design SHA-256: `sha256:1e72e9e706dbd6b8b9d19eb390061e4dfe7b4decc35a52123895516cf05577a1`.
- `Permission`, node `6007:51296`, native-design SHA-256: `sha256:8dcfa8d4dd7e1ac0279de8471fc4eb9ba7f975149f6cc2fab2b2c11ae1bc00c2`.
- `Menu`, node `6007:51317`, native-design SHA-256: `sha256:8e48e42c47bd36b778dbce4d80c86e06d2ca66d63cd4a1f5f81e05050b18544c`.
- `A/V Muted`, node `6066:89729`, native-design SHA-256: `sha256:76a77b1e16e47b47d73ec946a92e85567d4d70c1f185ff76a77efb0ee7de7cf5`.
- `Permission Denied Dialog`, node `6066:89749`, native-design SHA-256: `sha256:4fa3a0bfc322e9971d6d5598d432e4bb5abdd7b90d18e1ae6f2a0d0c63eab88b`.
- `Permission`, node `6066:89779`, native-design SHA-256: `sha256:adf04fe9c2bf2a6f29f11fdbfe7e35bdf0b3bf38f063c343a23cfdf4f8751c51`.

The UC references desktop previews `Broadcaster Preview 6007:51245`, `Video Conferencing Desktop Preview 6066:89727`, and `Video Conferencing Mobile Preview 6066:89005`; the frozen design coverage authorizes desktop only and explicitly excludes mobile, so do not implement or claim mobile readiness.

- **Viewport & Geometry:** Use a 1512x982 desktop viewport reference. The page fills the viewport with a near-black dim background. Center the pre-join control column horizontally and around `calc(50% - 32.25px)` vertically. Use a 40px vertical section gap, 24px control gap, 24px preview-to-form gap, a 480px preview/control width, 337.5px video tile height, 16px tile radius, 48px input/button height, 16px horizontal input padding, 8px button radius, and a 40px pill radius for the status chip. Preserve the desktop alignment and do not add responsive/mobile breakpoints.

- **Theme Tokens & Copy:** Use Inter. Heading: 34px/40px, weight 600, letter spacing 0.25px. Body: 16px/24px, weight 400, letter spacing 0.5px. Small chip: 14px/20px, weight 600, letter spacing 0.25px. Button: 16px/24px, weight 600, letter spacing 0.5px. Use `#000000` background, `#11131a` dim surface, `#191b23` default surface, `#2e3038` brighter surface, `#1d1f27` default border, `#272a31` bright border, `#eff0fa` high text, `#c5c6d0` medium text, `#8f9099` low text, `#2572ed` primary, `#004299` disabled primary, `#84aaff` disabled-primary text, `#538dff` logo accent, `#293042` secondary dim, and `#7e47eb` avatar background.

Render the exact visible copy from the captured frames: `Get Started`, `Setup your audio and video before joining`, `You are the first to join`, `Enter name`, `Karen A`, `Join Now`, `Go Live`, `Retry`, and the permission-denied dialog's captured title/body/recovery copy. The name field must be editable and the empty state must use `Enter name`; `Karen A` is a filled visual state only.

- **Copy & Visual States:** Implement camera and microphone controls, a name input, the primary join/action control, and the permission recovery dialog. Camera/microphone controls must visibly toggle the corresponding preview mute state. The preview avatar/video tile and mic indicator must follow the captured muted, permission, and denied states. The menu frame is visual reference for the overflow affordance; keep design-only menu entries non-functional unless the UC defines behavior. The UC-required permission action must call browser `navigator.mediaDevices.getUserMedia` only for requested camera/microphone tracks, retain the returned permission outcome, stop tracks after probing when no live preview is required, and render `UNKNOWN`, `GRANTED`, or `DENIED` without persisting anything.

For denied access, show the captured permission-denied dialog and its visible recovery action. Retry must reattempt the local permission request. Hardware absence must keep the relevant control disabled/muted and never enable a track without both requested access and available hardware. Viewer role preview is always muted.

- **Embedded Graphics:** Do not use external or temporary asset URLs. Recreate the captured generic logo, camera, microphone, overflow-dots, left-arrow, person/avatar, and close/retry icons with inline SVG components or pure CSS. Inline SVGs must use `currentColor`, have explicit `viewBox`, `aria-hidden="true"` when decorative, and be defined in the component or a local UI helper. A CSS avatar circle with initials, CSS divider, CSS three-dot overflow icon, and CSS crossed camera/microphone treatment are acceptable equivalents when they preserve the captured geometry and colors.

## Prompt C: Client Data & Action Flow

> **Scope:** Connect client state and user triggers to the API/local flow and post-action updates.

Continue working on the pre-join preview component. Implement a local `PreviewCommand` with `participantKey`, `role`, `displayName`, `requestCamera`, and `requestMicrophone`, and a local `PreviewState` with `participantKey`, camera/microphone permission, camera/microphone availability, camera/microphone enabled, and `isReadyToJoin`. Use React state and browser media APIs; there is no HTTP request, API client, server response, session-membership write, or navigation requirement in this UC.

The local prepare operation must trim the display name for readiness while preserving the input value for display, set the returned participant key exactly to the command key, and derive enabled state only from granted permission, available hardware, and the corresponding request flag. On success, update the preview and control state, retain the permission outcome, and keep the join action enabled only when the trimmed name length is 1–50 characters. Do not write to `participants`, `media_preferences`, or `view_preferences`.

## Prompt D: Input Guards, Loading & Errors

> **Scope:** Enforce client pre-checks, busy locks, and non-destructive failure feedback.

While a permission request is pending, disable camera/microphone permission actions and the primary action, show a visible loading treatment consistent with the captured control styling, and prevent duplicate requests. If browser access fails or is denied, set the relevant permission to `DENIED`, disable the relevant media state, and display the captured permission-denied dialog and recovery action. Hardware-unavailable states remain muted and explain the state through the existing visual treatment.

Before any local permission operation, trim the display name and reject empty or longer-than-50-character values with an inline validation message near the name field; do not request media when validation fails. A viewer must remain camera- and microphone-muted regardless of permission. No backend validation applies because this operation is client-local.

## Prompt E: Domain Rules & Constraints

> **Scope:** Enforce all frozen Business Rules accurately across frontend and backend trust boundaries.

### Business Rule: BR-RJPP-01
- **Title & Kind:** Permission And Hardware · natural language postcondition
- **Specification:** The preview state enables the camera only when camera permission is GRANTED, a camera device is available, and camera access was requested; similarly, it enables the microphone only when microphone permission is GRANTED, a microphone device is available, and microphone access was requested. (Scope: `PreviewService::prepare(command: PreviewCommand): PreviewState`)
- **Enforcement & Failure:** frontend · The relevant device remains disabled/muted and the permission-denied or unavailable state is shown. · Trace: UC BF-1.4–BF-1.5 and AF-1; local preview state.

### Business Rule: BR-RJPP-02
- **Title & Kind:** Viewer Preview Muted · natural language postcondition
- **Specification:** When the participant role is VIEWER, both cameraEnabled and microphoneEnabled in the preview state must remain false. (Scope: `PreviewService::prepare(command: PreviewCommand): PreviewState`)
- **Enforcement & Failure:** frontend · Viewer camera and microphone stay muted. · Trace: PreviewState and local role handling.

### Business Rule: BR-RJPP-03
- **Title & Kind:** Name Readiness · natural language postcondition
- **Specification:** The preview isReadyToJoin flag is true if and only if displayName is non-null and its trimmed length (excluding leading and trailing whitespace) is between 1 and 50 characters inclusive. (Scope: `PreviewService::prepare(command: PreviewCommand): PreviewState`)
- **Enforcement & Failure:** frontend · Keep the primary action unavailable and show inline name validation. · Trace: UC BF-1.2 and name control.

### Business Rule: BR-RJPP-04
- **Title & Kind:** Preview Key · natural language postcondition
- **Specification:** The resulting preview state must preserve participantKey equal to command.participantKey. (Scope: `PreviewService::prepare(command: PreviewCommand): PreviewState`)
- **Enforcement & Failure:** frontend · Preserve the exact local participant key. · Trace: PreviewCommand/PreviewState mapping.

### Business Rule: BR-RJPP-05
- **Title & Kind:** Camera Denied State · natural language postcondition
- **Specification:** Whenever cameraPermission is anything other than GRANTED, cameraEnabled must remain false. (Scope: `PreviewService::prepare(command: PreviewCommand): PreviewState`)
- **Enforcement & Failure:** frontend · Camera is not enabled unless permission is granted. · Trace: UC EF-1 and camera control.

### Business Rule: BR-RJPP-06
- **Title & Kind:** Microphone Denied State · natural language postcondition
- **Specification:** Whenever microphonePermission is anything other than GRANTED, microphoneEnabled must remain false. (Scope: `PreviewService::prepare(command: PreviewCommand): PreviewState`)
- **Enforcement & Failure:** frontend · Microphone is not enabled unless permission is granted. · Trace: UC EF-1 and microphone control.

### Business Rule: BR-RJPP-07
- **Title & Kind:** Client Local Preview · natural language postcondition
- **Specification:** Join-preview preparation is strictly client-local and must not create, modify, or delete any persisted Participant, MediaPreference, or ViewPreference records. (Scope: `PreviewService::prepare(command: PreviewCommand): PreviewState`)
- **Enforcement & Failure:** frontend · Do not persist or mutate participant, media-preference, or view-preference records. · Trace: UC Notes and local browser-state boundary.

## Prompt F: Context & Precedence

> **Scope:** Use the requirements above with the React 18, TypeScript, Vite, Tailwind CSS, React Router 7, and Zustand versions pinned by `finalsource/fe/package.json` and its lockfile. Preserve `finalsource/fe/src/index.css`, existing Vite configuration, and the current project architecture. The approved database schema is reference-only for this client-local use case; no migration, entity, API, or database change is authorized. The embedded desktop design specification and inline SVG/CSS asset equivalents in Prompt B are authoritative for visual implementation. Requirements explicitly present in this prompt take priority over existing conventions.

| Priority | Authority |
| :---: | :--- |
| 1 | Approved UC prompt requirements (Prompts A–E) |
| 2 | Pinned API contracts, DBML schema & project engineering rules |
| 3 | Embedded Prompt B design tokens, states & inline SVGs |
| 4 | Existing `finalsource/` architecture & patterns |
