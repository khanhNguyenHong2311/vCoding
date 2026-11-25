# Flow accuracy: final-audit-01

Status: not_evaluable
Rubric: completion-critical-flow-runtime-v2
Source revision: sha256:2af6fbb132080962b3d8f6220b9616875c22e9808db3aef066c3f736697f120f
Flow accuracy: N/A
Flow error: N/A
Evaluated coverage: 66.666667%
Execution blocked: no
Execution blocker defects: none
Accuracy bounds: 66.666667% to 100.0%

Flows: 2 correct, 0 incorrect, 1 not evaluable, 3 total

| Flow | Type | Status | Cause / unavailable reason | Noncritical deviations |
|---|---|---|---|---:|
| BF-1 | main | correct |  | 0 |
| AF-1 | alternative | correct |  | 0 |
| EF-1 | exception | not_evaluable | Headless Chromium worker auto-grants media permissions; authentic denial was not re-triggered on repaired build. Headless Chromium worker auto-grants media permissions; prior followup-uc01-01 verdict retained under accepted-audit-results-v1. A connected completion observation is not available. | 0 |

{"category": "environment", "affected_targets": "EF-1 (re-verification on repaired build), BR-RJPP-05, BR-RJPP-06", "reason": "Automated headless Chromium worker auto-grants getUserMedia({video:true,audio:true}); authentic permission denial could not be re-triggered on the repaired build without manual browser permission blocking (prior followup-uc01-01 already confirmed EF-1, BR-RJPP-05, and BR-RJPP-06 correct).", "impact": "Under accepted-audit-results-v1, EF-1 retains its accepted correct verdict from followup-uc01-01 while final-audit-01 records EF-1 as not_evaluable on the post-repair revision."}

## Observation trace

- obs-uc01-post-bf1 / BF-1: 2026-11-24T14:43:51.147644+07:00 to 2026-11-24T14:44:26.147644+07:00; completed; entry http://localhost:8080/; end All BF-1 controls, live video preview, Device settings, repeat Go Live, VIEWER mode, and network isolation verified.
  1. Open http://localhost:8080/, click 'Open settings', test name validation, and click 'Go Live' twice -> 'Open settings' opened 'Device settings' modal; 'Alice Test' enabled 'Go Live'; first click rendered live <video class='preview-video'> and unmuted .tile-mic; second click produced 0 error dialogs and kept stream active. (entry, BF-1.1, BF-1.2, BF-1.3, BF-1.4, BF-1.5)
  2. Open 'More options', select VIEWER, click Go Live, and verify http://localhost:8080/?role=VIEWER -> VIEWER mode disabled camera/mic toggles, stopped <video>, set .tile-mic to muted, and kept controls disabled on Go Live. (terminal_outcome)
- obs-uc01-post-af1 / AF-1: 2026-11-24T14:44:31.147644+07:00 to 2026-11-24T14:45:01.147644+07:00; completed; entry http://localhost:8080/; end Camera off removes <video> and shows avatar 'AT'; mic off updates .tile-mic to .muted with data-muted='true' and mic-off icon; toggling back ON restores live video and unmuted mic.
  1. Toggle camera off, toggle microphone off, then toggle both back ON -> <video> removed and avatar 'AT' shown on cam off; .tile-mic became '.tile-mic muted' / data-muted='true' on mic off; both restored live feed and unmuted state when turned back on. (entry, branch, AF-1.3a, AF-1.3b, terminal_outcome)
- obs-uc01-post-ef1 / EF-1: 2026-11-24T14:45:06.147644+07:00 to 2026-11-24T14:45:36.147644+07:00; incomplete; entry http://localhost:8080/; end Permission denial unobservable in auto-grant headless worker.
  1. Attempt permission denial check in headless worker -> Auto-granted by headless browser harness; authentic NotAllowedError not triggered natively. (entry, branch, EF-1.4a, EF-1.4b, terminal_outcome)

Evidence paths, SHA-256 values, target decisions and source findings: companion JSON input.
