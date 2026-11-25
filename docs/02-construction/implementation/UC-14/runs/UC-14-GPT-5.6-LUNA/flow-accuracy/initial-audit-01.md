# Flow accuracy: initial-audit-01

Status: repair_required
Rubric: completion-critical-flow-runtime-v2
Source revision: sha256:d3a9fc7d65c25cd55c21abf5f360887c3220515108b886ceef07d436f89258a5
Flow accuracy: 50.0%
Flow error: 50.0%
Evaluated coverage: 100.0%
Execution blocked: no
Execution blocker defects: none
Accuracy bounds: 50.0% to 50.0%

Flows: 2 correct, 2 incorrect, 0 not evaluable, 4 total

| Flow | Type | Status | Cause / unavailable reason | Noncritical deviations |
|---|---|---|---|---:|
| BF-1 | main | correct |  | 0 |
| AF-1 | alternative | incorrect | DEF-UC14-02 | 0 |
| AF-2 | alternative | incorrect | DEF-UC14-03 | 0 |
| EF-1 | exception | correct |  | 0 |


## Observation trace

- obs-uc14-bf1-01 / BF-1: 2026-11-25T23:04:38+07:00 to 2026-11-25T23:05:06+07:00; completed; entry Bottom bar Session menu button on joined-session interface; end Layout updated via HTTP 200 PATCH .../preferences to SIDEBAR and reverted to EQUAL_PROMINENCE with matching CSS stage classes.
  1. Click Session menu button to open view controls. -> Broadcaster session menu opened displaying Layout radio options (Equal prominence checked, Sidebar, Presenter). (entry, BF-1.1, BF-1.2)
  2. Select Sidebar layout option. -> PATCH /api/v1/sessions/.../preferences returned HTTP 200 with view.layout=SIDEBAR; UI checked Sidebar and updated stage to layout-sidebar, then reverted to Equal prominence cleanly. (BF-1.3, BF-1.4, BF-1.5, BF-1.6, terminal_outcome)
- obs-uc14-af1-01 / AF-1: 2026-11-25T23:05:12+07:00 to 2026-11-25T23:05:18+07:00; completed; entry Session menu -> Enable Picture-in-Picture; end Notice 'Picture-in-Picture requires an active video stream.' displayed; zero PATCH requests sent and no PiP view rendered.
  1. Open Session menu. -> Session menu opened displaying Enable Picture-in-Picture control. (entry, BF-1.1)
  2. Click Enable Picture-in-Picture. -> Displayed notice 'Picture-in-Picture requires an active video stream.', sent 0 network requests, and rendered no PiP view. (branch, AF-1.3a, AF-1.3b, terminal_outcome)
- obs-uc14-af2-01 / AF-2: 2026-11-25T23:05:24+07:00 to 2026-11-25T23:05:45+07:00; completed; entry Session menu -> Side panel group; end PATCH .../preferences returned HTTP 200 and updated radio highlight in menu, but no visible side panel rendered on screen.
  1. Click Participants under Side panel in Session menu. -> PATCH returned HTTP 200 (sidePanel='PARTICIPANTS') and radio became checked, but no Participants side panel opened in UI. (entry, BF-1.1, branch, AF-2.3a)
  2. Click Settings and then Close side panel under Side panel. -> PATCH returned HTTP 200 (sidePanel='SETTINGS' then null), yet no side panel opened or closed on screen. (AF-2.3b, terminal_outcome)
- obs-uc14-ef1-01 / EF-1: 2026-11-25T23:05:50+07:00 to 2026-11-25T23:05:55+07:00; completed; entry Session menu -> Layout -> Presenter; end HTTP 422 received, failure banner displayed, and EQUAL_PROMINENCE layout retained.
  1. Open Session menu with Equal prominence active. -> Session menu opened showing Presenter layout option. (entry, BF-1.1, BF-1.2, BF-1.3)
  2. Click Presenter under Layout. -> PATCH .../preferences failed HTTP 422 ('Presenter layout requires an active content share.'), UI displayed failure banner, and Equal prominence remained active. (branch, EF-1.5a, EF-1.5b, terminal_outcome)

Evidence paths, SHA-256 values, target decisions and source findings: companion JSON input.
