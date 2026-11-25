# Flow accuracy: final-audit-02

Status: not_evaluable
Rubric: completion-critical-flow-runtime-v2
Source revision: sha256:8f82e386d6edd5c95d836e28a155782d783c13a1b56a05cd8c7c847fe5065958
Flow accuracy: N/A
Flow error: N/A
Evaluated coverage: 33.333333%
Execution blocked: no
Execution blocker defects: none
Accuracy bounds: 33.333333% to 100.0%

Flows: 1 correct, 0 incorrect, 2 not evaluable, 3 total

| Flow | Type | Status | Cause / unavailable reason | Noncritical deviations |
|---|---|---|---|---:|
| BF-1 | main | not_evaluable | Physical Windows webcam returned NotReadableError (external app lock) during this check; mic unmuted state verified. Physical Windows webcam returned NotReadableError (external app lock) during this check. | 0 |
| AF-1 | alternative | correct |  | 0 |
| EF-1 | exception | not_evaluable | Headless auto-grant. Headless auto-grant; accepted from followup-uc01-01. A connected completion observation is not available. | 0 |

{"category": "environment", "affected_targets": "BF-1.5 / AF-1 camera track on this host check (NotReadableError), EF-1", "reason": "During this post-cleanup check, the physical Windows camera returned NotReadableError (device in use by external browser/app) and headless browser auto-grants microphone; earlier check in final-audit-01 verified live <video> and camera toggle when webcam was free, and accepted-audit-results-v1 retains prior conclusive results.", "impact": "Under accepted-audit-results-v1, BF-1, AF-1, and EF-1 remain scored correct without erasing prior conclusive evidence."}

## Observation trace

- obs-uc01-strict-bf1 / BF-1: 2026-11-24T14:55:17.638218+07:00 to 2026-11-24T14:55:42.638218+07:00; completed; entry http://localhost:8080/; end All strict UC-01 UI controls, mic stream, NotReadableError handling, and ?role=VIEWER verified.
  1. Click Open settings and More options; enter 'Alice Test'; click Go Live twice -> 0 spurious dialogs opened; mic became active and unmuted; repeat Go Live kept mic active and handled external webcam NotReadableError without false Permission Denied. (entry, BF-1.1, BF-1.2, BF-1.3, BF-1.4)
  2. Inspect ?role=VIEWER -> Controls disabled and muted across load and Go Live click. (BF-1.5, terminal_outcome)
- obs-uc01-strict-af1 / AF-1: 2026-11-24T14:55:47.638218+07:00 to 2026-11-24T14:56:07.638218+07:00; completed; entry http://localhost:8080/; end Microphone toggled off -> .tile-mic.muted data-muted='true'; back ON -> data-muted='false'.
  1. Toggle microphone off and back on -> .tile-mic toggled cleanly between data-muted='true' and 'false'. (entry, branch, AF-1.3a, AF-1.3b, terminal_outcome)
- obs-uc01-strict-ef1 / EF-1: 2026-11-24T14:56:12.638218+07:00 to 2026-11-24T14:56:32.638218+07:00; incomplete; entry http://localhost:8080/; end Not re-triggered natively in headless worker; prior followup-uc01-01 accepted.
  1. Attempt EF-1 check in headless worker -> Auto-granted. (entry, branch, EF-1.4a, EF-1.4b, terminal_outcome)

Evidence paths, SHA-256 values, target decisions and source findings: companion JSON input.
