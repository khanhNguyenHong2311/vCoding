---
artifact_type: bug-fixing-sub-prompt
uc_id: "UC-01"
run_id: "UC-01-GPT-5.6-LUNA"
repair_index: 1
defect_id: "DEF-UC01-01"
defect_fingerprint: "sha256:489a42d08b9f512a3b2338c351d00582a57885a9ab987c5b09467f4dbadec65c"
source_revision: "sha256:e3917a3de5654cc63353e2de58e3705258e14739abc9b3e048a5d672865f8515"
---

# Repair 1 — Missing live camera video stream and muted preview indicator

## Evidence

### Defect Summary

- Category: `ui`
- Description: Upon granting camera and microphone permissions, `finalsource/fe/src/App.tsx` stops all `MediaStream` tracks immediately (`stream.getTracks().forEach(t => t.stop())`) and `.video-tile` renders only static initials and an unmuted mic icon with zero `<video>` elements. Granting permissions fails to render live camera video (`BF-1.5`), toggling camera or microphone off fails to show a muted preview state (`AF-1.3b`), and pre-permission camera/microphone clicks do nothing.
- Reproduction steps:
  1. Open `http://localhost:8080/` and enter a valid display name such as `'Alice Test'`.
  2. Click `'Go Live'` and allow camera and microphone permissions.
  3. Observe `.video-tile` renders only the static initials avatar with zero `<video>` elements.
  4. Click `'Toggle camera'` and `'Toggle microphone'` to turn them off and inspect `.video-tile` and `.tile-mic`.

### Evidence 1

- Source file: `docs/02-construction/implementation/UC-01/runs/UC-01-GPT-5.6-LUNA/flow-accuracy/evidence/initial-audit-01/obs-uc01-bf1/ui-bf1-preview.txt`
- Lines: `N/A`
- Locator: `obs-uc01-bf1/ui-bf1-preview.txt`
- Defect finding: Runtime `BF-1` trace showing `videoCount=0` after permission grant and non-responsive pre-permission controls.
- Content: Clicking `'Toggle camera'` and `'Toggle microphone'` before `'Go Live'` produced no DOM change; after `'Go Live'` granted permissions, `videoCount` remained `0` and `.video-tile` showed only static `'AT'` avatar and mic SVG.

### Evidence 2

- Source file: `docs/02-construction/implementation/UC-01/runs/UC-01-GPT-5.6-LUNA/flow-accuracy/evidence/initial-audit-01/obs-uc01-bf1/final_step_18.png`
- Lines: `N/A`
- Locator: `obs-uc01-bf1/final_step_18.png`
- Defect finding: Screenshot after granting camera/mic permissions showing active blue control buttons alongside static avatar `'AT'` with zero live video feed.
- Content: Screenshot showing `'Get Started'` pre-join screen with active camera/microphone buttons, display name `'Alice Test'`, and `.video-tile` displaying only static `'AT'` avatar and unmuted mic icon.

### Evidence 3

- Source file: `docs/02-construction/implementation/UC-01/runs/UC-01-GPT-5.6-LUNA/flow-accuracy/evidence/initial-audit-01/obs-uc01-af1/ui-af1-mute.txt`
- Lines: `N/A`
- Locator: `obs-uc01-af1/ui-af1-mute.txt`
- Defect finding: Runtime `AF-1` trace showing identical unmuted `.tile-mic` SVG and unchanged tile when camera and microphone are toggled off.
- Content: Clicking `'Toggle camera'` and `'Toggle microphone'` removed `.active` on controls while `videoCount` stayed `0` and `.tile-mic` displayed the identical unmuted SVG.

### Evidence 4

- Source file: `finalsource/fe/src/App.tsx`
- Lines: `N/A`
- Locator: `finalsource/fe/src/App.tsx:82,107-109,124-127`
- Defect finding: Tracks are stopped immediately at line 82 and `.video-tile` renders static markup without `<video>` or muted badge.
- Content: `stream.getTracks().forEach((track) => track.stop())` stops the stream on grant, `toggle()` returns early when permission is not `'GRANTED'`, and `.video-tile` lacks `<video>` and muted indicator state.

## Required correction

Affected Flow IDs: `BF-1`, `AF-1`.

Affected Flow step IDs: `BF-1.5`, `AF-1.3b`.

- `BF-1.5`: The client renders the media preview and current control states.
- `AF-1.3a` (`3a`): The prospective participant turns the microphone or camera off.
- `AF-1.3b` (`3b`): The client renders the corresponding muted preview state.

Attach active `MediaStream` tracks to a live `<video>` element inside `.video-tile` when `cameraEnabled` is `true` (`BF-1.5`), detach/stop the video feed back to the avatar fallback when `cameraEnabled` is turned off, and render an explicit muted preview state/icon inside `.tile-mic` when `microphoneEnabled` is `false` (`AF-1.3b`), preserving the existing visual design layout.

## Scope

- Known affected files: `finalsource/fe/src/App.tsx`, `finalsource/fe/src/index.css`
- Affected targets: Flows `BF-1` (`BF-1.5`), `AF-1` (`AF-1.3b`); UI targets `div.video-tile`, `div.tile-mic`, `button[aria-label='Toggle camera']`, `button[aria-label='Toggle microphone']`

## Completion

Report changed files, verification evidence, and the reassessment of every affected target. Preserve first-pass evidence without overwriting it.
