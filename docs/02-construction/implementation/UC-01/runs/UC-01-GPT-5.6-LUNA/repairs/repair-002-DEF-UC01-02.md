---
artifact_type: bug-fixing-sub-prompt
uc_id: "UC-01"
run_id: "UC-01-GPT-5.6-LUNA"
repair_index: 2
defect_id: "DEF-UC01-02"
defect_fingerprint: "sha256:feff7daa70f91117e43ca091930d45ae63eff265ce4757638dfdf8a996162ad9"
source_revision: "sha256:e3917a3de5654cc63353e2de58e3705258e14739abc9b3e048a5d672865f8515"
---

# Repair 2 — Settings button opens permission-denied modal and repeat Go Live falsely resets permissions

## Evidence

### Defect Summary

- Category: `flow`
- Description: `finalsource/fe/src/App.tsx` line 136 wires the `'Open settings'` (`...`) button to `setDialog(true)`, opening the `'Allow camera and microphone'` permission-denied dialog instead of device settings (`BF-1.2`), while other `'...'` controls do nothing. Additionally, `requestPermissions` sends `{ video: false, audio: false }` to `getUserMedia` when both devices are already active, throwing `TypeError` into `catch`, disabling active devices, and opening the permission-denied modal (`BF-1.4`).
- Reproduction steps:
  1. Open `http://localhost:8080/` and click `'...'` (`'Open settings'`) next to the microphone control.
  2. Observe the `'Allow camera and microphone'` permission-denied modal opening erroneously.
  3. Enter a valid name, click `'Go Live'` to activate camera and microphone, then click `'Go Live'` again (or open settings and click `'Retry'`).
  4. Observe `getUserMedia({ video: false, audio: false })` failing, turning both controls inactive, and opening the permission-denied modal.

### Evidence 1

- Source file: `docs/02-construction/implementation/UC-01/runs/UC-01-GPT-5.6-LUNA/flow-accuracy/evidence/initial-audit-01/obs-uc01-bf1/ui-bf1-preview.txt`
- Lines: `N/A`
- Locator: `obs-uc01-bf1/ui-bf1-preview.txt`
- Defect finding: Live observations of `'Open settings'` opening the permission-denied modal and second `'Go Live'` click reverting permissions.
- Content: Clicking `'Open settings'` opened the `'Allow camera and microphone'` dialog; clicking `'Go Live'` twice triggered `getUserMedia({video:false,audio:false})` rejection and deactivated both devices. `'More options'` did nothing.

### Evidence 2

- Source file: `docs/02-construction/implementation/UC-01/runs/UC-01-GPT-5.6-LUNA/flow-accuracy/evidence/initial-audit-01/obs-uc01-ef1/final_step_34.png`
- Lines: `N/A`
- Locator: `obs-uc01-ef1/final_step_34.png`
- Defect finding: Screenshot of the `'Allow camera and microphone'` dialog falsely triggered when clicking `'Open settings'` or re-clicking `'Go Live'` while active.
- Content: Modal dialog titled `'Allow camera and microphone'` with text `'Permission was denied. Allow access in your browser settings, then retry.'` and Close/Retry buttons.

### Evidence 3

- Source file: `finalsource/fe/src/App.tsx`
- Lines: `N/A`
- Locator: `finalsource/fe/src/App.tsx:77-99,136`
- Defect finding: `App.tsx:136` directly triggers the permission dialog and `App.tsx:77-99` calls `getUserMedia({video:false,audio:false})` when already active.
- Content: `requestCamera` and `requestMicrophone` evaluate to `false` when enabled, and `onClick={() => setDialog(true)}` is bound directly to `'Open settings'`.

## Required correction

Affected Flow ID: `BF-1`.

Affected Flow step IDs: `BF-1.2`, `BF-1.4`.

- `BF-1.2`: The client presents the camera, microphone, name, and permission controls shown by the design.
- `BF-1.4`: The client requests access and receives an outcome.

Remove the erroneous `setDialog(true)` binding from `'Open settings'` (`BF-1.2`) and ensure settings/options controls open valid settings/options UI without triggering the permission-denied dialog. Ensure invoking `'Go Live'` or `'Retry'` when permissions are already granted or active does not call `getUserMedia({ video: false, audio: false })` or falsely mark permissions as `'DENIED'` (`BF-1.4`).

## Scope

- Known affected files: `finalsource/fe/src/App.tsx`
- Affected targets: Flow `BF-1` (`BF-1.2`, `BF-1.4`); UI targets `button[aria-label='Open settings']`, `button[aria-label='More options']`, `button.join-button`, `button.retry-button`

## Completion

Report changed files, verification evidence, and the reassessment of every affected target. Preserve first-pass evidence without overwriting it.
