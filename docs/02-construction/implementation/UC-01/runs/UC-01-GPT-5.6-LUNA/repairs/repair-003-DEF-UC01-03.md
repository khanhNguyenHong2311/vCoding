---
artifact_type: bug-fixing-sub-prompt
uc_id: "UC-01"
run_id: "UC-01-GPT-5.6-LUNA"
repair_index: 3
defect_id: "DEF-UC01-03"
defect_fingerprint: "sha256:9ed7f4f4ce09f1fa6a4a323c3141aa70aa186f6c3443187a972d3c8e9d5c3457"
source_revision: "sha256:e3917a3de5654cc63353e2de58e3705258e14739abc9b3e048a5d672865f8515"
---

# Repair 3 — Viewer role is unreachable from the pre-join web UI

## Evidence

### Defect Summary

- Category: `ui`
- Description: Although `finalsource/fe/src/App.tsx` checks `role === 'VIEWER'` in event handlers, `role` is hardcoded via `useState<ParticipantRole>('HOST')` with no UI control, route, or URL parameter to select `'VIEWER'`. Real users cannot reach or test `VIEWER` muted-preview enforcement (`BR-RJPP-02`) on the live web page.
- Reproduction steps:
  1. Open `http://localhost:8080/` and inspect all visible UI controls and URL parameters.
  2. Verify no control or parameter allows switching participant role from `'HOST'` to `'VIEWER'`.

### Evidence 1

- Source file: `docs/02-construction/implementation/UC-01/runs/UC-01-GPT-5.6-LUNA/flow-accuracy/evidence/initial-audit-01/obs-uc01-bf1/ui-bf1-preview.txt`
- Lines: `N/A`
- Locator: `obs-uc01-bf1/ui-bf1-preview.txt`
- Defect finding: Confirmed zero role selector or `VIEWER` mode control rendered in the live UI.
- Content: Initial load renders only `'Get Started'`, `'You are the first to join'`, video tile, camera/mic/settings/more-options buttons, name field, and `'Go Live'`, with no role selection UI.

### Evidence 2

- Source file: `finalsource/fe/src/App.tsx`
- Lines: `N/A`
- Locator: `finalsource/fe/src/App.tsx:50,74,106`
- Defect finding: `App.tsx:50` hardcodes `ParticipantRole` to `'HOST'` with no setter or input.
- Content: `const [role] = useState<ParticipantRole>('HOST')` has no state updater or external role selector.

## Required correction

Affected Business Rule ID: `BR-RJPP-02`.

```ocl
BR-RJPP-02 - Viewer Preview Muted
context PreviewService::prepare(command: PreviewCommand): PreviewState
post BR_RJPP_02_ViewerPreviewMuted:
  command.role = ParticipantRole::VIEWER implies not result.cameraEnabled and not result.microphoneEnabled
```

Expose a user-accessible role selection mechanism (such as a role option in the `'More options'` menu and/or URL query support) while preserving the existing UI layout, so a participant can switch to `ParticipantRole::VIEWER` and confirm that `cameraEnabled` and `microphoneEnabled` stay `false` (`disabled`).

## Scope

- Known affected files: `finalsource/fe/src/App.tsx`
- Affected targets: `BR-RJPP-02`; UI target `section.preview-shell`

## Completion

Report changed files, verification evidence, and the reassessment of every affected target. Preserve first-pass evidence without overwriting it.
