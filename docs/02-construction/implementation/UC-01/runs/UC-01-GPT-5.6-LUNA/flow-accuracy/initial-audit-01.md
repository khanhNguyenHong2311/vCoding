# Flow accuracy: initial-audit-01

Status: not_evaluable
Rubric: completion-critical-flow-runtime-v2
Source revision: sha256:e3917a3de5654cc63353e2de58e3705258e14739abc9b3e048a5d672865f8515
Flow accuracy: N/A
Flow error: N/A
Evaluated coverage: 66.666667%
Execution blocked: no
Execution blocker defects: none
Accuracy bounds: 0.0% to 33.333333%

Flows: 0 correct, 2 incorrect, 1 not evaluable, 3 total

| Flow | Type | Status | Cause / unavailable reason | Noncritical deviations |
|---|---|---|---|---:|
| BF-1 | main | incorrect | DEF-UC01-02, DEF-UC01-01 | 0 |
| AF-1 | alternative | incorrect | DEF-UC01-01 | 0 |
| EF-1 | exception | not_evaluable | Automated headless Chromium harness auto-grants getUserMedia({video:true, audio:true}); authentic permission denial could not be triggered natively without source mocks. Authentic EF-1.4a denial condition was not reached natively in headless Chromium. Authentic browser permission denial (EF-1.4a) was unreachable in the auto-granting headless Chromium harness. A connected completion observation is not available. | 0 |

{"category": "environment", "affected_targets": "EF-1 (EF-1.4a, EF-1.4b, terminal_outcome), BR-RJPP-05, BR-RJPP-06", "reason": "Automated headless Chromium harness auto-grants navigator.mediaDevices.getUserMedia({video: true, audio: true}); authentic browser permission denial (NotAllowedError -> DENIED state) cannot be triggered natively without altering application source or injecting mocks.", "impact": "EF-1 authentic permission-denied path and DENIED state transitions for BR-RJPP-05 and BR-RJPP-06 remain not_evaluable until researcher provides manual verdict or authorized permission-blocked measurement."}

## Observation trace

- obs-uc01-bf1 / BF-1: 2026-11-24T14:16:50.163364+07:00 to 2026-11-24T14:17:25.163364+07:00; completed; entry http://localhost:8080/; end Permission controls active after Go Live, but zero <video> preview rendered, 'Open settings' opened permission-denied dialog, and second Go Live triggered false error dialog.
  1. Open http://localhost:8080/, inspect controls, test whitespace/55-char/valid name validation, and click 'Open settings' -> UI rendered heading, avatar 'K', controls, and name validation; however clicking 'Open settings' erroneously opened 'Allow camera and microphone' dialog, and no role selector exists. (entry, BF-1.1, BF-1.2)
  2. Click 'Go Live' with 'Alice Test', observe granted state and .video-tile DOM, then click 'Go Live' a second time while active -> First 'Go Live' turned controls active with 0 <video> elements (static 'AT' avatar + mic SVG only); second 'Go Live' sent getUserMedia({video:false,audio:false}) and wrongly reset permissions/opened denied dialog. Zero backend API requests occurred. (BF-1.3, BF-1.4, BF-1.5, terminal_outcome)
- obs-uc01-af1 / AF-1: 2026-11-24T14:17:30.163364+07:00 to 2026-11-24T14:18:00.163364+07:00; completed; entry http://localhost:8080/; end Toggle buttons lost .active styling, but .video-tile had no video feed to turn off and .tile-mic remained static unmuted mic SVG.
  1. Click 'Toggle camera' off and 'Toggle microphone' off after permission grant -> Both buttons removed .active class; however videoCount was already 0 (no video stream stopped/switched to avatar) and .tile-mic icon remained unchanged unmuted SVG. (entry, branch, AF-1.3a, AF-1.3b, terminal_outcome)
- obs-uc01-ef1 / EF-1: 2026-11-24T14:18:05.163364+07:00 to 2026-11-24T14:18:35.163364+07:00; incomplete; entry http://localhost:8080/; end Authentic NotAllowedError on initial {video:true, audio:true} request could not be observed due to auto-grant harness.
  1. Attempt initial permission request under non-mocked headless Chromium to observe EF-1.4a denial branch -> Browser auto-granted {video:true, audio:true}; authentic denial unobservable. Secondary bug path showed dialog screenshot when triggered via repeat Go Live / Open settings. (entry, branch, EF-1.4a, EF-1.4b, terminal_outcome)

Evidence paths, SHA-256 values, target decisions and source findings: companion JSON input.
