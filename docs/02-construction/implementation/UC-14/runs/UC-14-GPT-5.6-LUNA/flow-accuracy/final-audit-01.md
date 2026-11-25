# Flow accuracy: final-audit-01

Status: scored
Rubric: completion-critical-flow-runtime-v2
Source revision: sha256:a7adf34ad3c9d46231854b6d496aac489c03a360f41cdf60fdc3f0e28533a355
Flow accuracy: 100.0%
Flow error: 0.0%
Evaluated coverage: 100.0%
Execution blocked: no
Execution blocker defects: none
Accuracy bounds: 100.0% to 100.0%

Flows: 4 correct, 0 incorrect, 0 not evaluable, 4 total

| Flow | Type | Status | Cause / unavailable reason | Noncritical deviations |
|---|---|---|---|---:|
| BF-1 | main | correct |  | 0 |
| AF-1 | alternative | correct |  | 0 |
| AF-2 | alternative | correct |  | 0 |
| EF-1 | exception | correct |  | 0 |


## Observation trace

- obs-uc14-post-bf1-01 / BF-1: 2026-11-25T23:24:30+07:00 to 2026-11-25T23:24:58+07:00; completed; entry Session menu -> Layout; end Layout updated to SIDEBAR and reverted to EQUAL_PROMINENCE with HTTP 200.
  1. Open Session menu and click Sidebar. -> HTTP 200 and stage switched to layout-sidebar. (entry, BF-1.1, BF-1.2, BF-1.3, BF-1.4, BF-1.5)
  2. Click Equal prominence. -> HTTP 200 and stage reverted to layout-equal_prominence. (BF-1.6, terminal_outcome)
- obs-uc14-post-af1-01 / AF-1: 2026-11-25T23:26:50+07:00 to 2026-11-25T23:26:58+07:00; completed; entry Session menu -> Enable Picture-in-Picture; end PATCH HTTP 200 (pictureInPicture=true, sidePanel=null), in-app PiP mini-window rendered, and Exit PiP reverted cleanly.
  1. Open Session menu. -> Session menu opened. (entry, BF-1.1)
  2. Click Enable Picture-in-Picture then Exit PiP. -> PATCH returned HTTP 200, side panel cleared, PiP mini-window rendered cleanly, and Exit PiP restored normal stage. (branch, AF-1.3a, AF-1.3b, terminal_outcome)
- obs-uc14-post-af2-01 / AF-2: 2026-11-25T23:25:10+07:00 to 2026-11-25T23:26:40+07:00; completed; entry Session menu -> Side panel; end Participants & Settings drawers opened cleanly with with-side-panel stage adjustment, and Close side panel closed drawer.
  1. Select Participants and Settings under Side panel. -> PATCH returned HTTP 200 and visible Participants/Settings panels opened with stage class with-side-panel. (entry, BF-1.1, branch, AF-2.3a)
  2. Click Close side panel. -> PATCH HTTP 200 (sidePanel=null), Settings drawer closed, stage restored. (AF-2.3b, terminal_outcome)
- obs-uc14-post-ef1-01 / EF-1: 2026-11-25T23:27:03+07:00 to 2026-11-25T23:27:07+07:00; completed; entry Session menu -> Layout -> Presenter; end HTTP 422 received, failure banner displayed, Equal prominence retained.
  1. Open Session menu. -> Menu opened with Equal prominence checked. (entry, BF-1.1, BF-1.2, BF-1.3)
  2. Click Presenter. -> HTTP 422 notice shown and Equal prominence retained. (branch, EF-1.5a, EF-1.5b, terminal_outcome)

Evidence paths, SHA-256 values, target decisions and source findings: companion JSON input.
