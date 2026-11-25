## Observed workflow metrics

Status: open

| Scope | Input | Cached input | Output | Reasoning output | Total | Duration seconds | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 1220829 | 1130368 | 9601 | 1139 | 1230430 | 139.432 | 254.212 | 1 | 21 |
| source_generation | 2567534 | 2529024 | 7449 | 844 | 2574983 | 129.839 | 196.438 | 1 | 18 |
| sub_prompt_generation | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| repair | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| workflow | 3788363 | 3659392 | 17050 | 1983 | 3805413 | N/A | 450.65 | 2 | 39 |

Cached input is included in input; reasoning output is included in output.
Duration seconds sum captured work intervals. Wall-clock seconds sum rollout durations of the same turns as tokens. Waiting between turns and measurement/report/export turns are excluded; Allow/Deny waits within selected turns are included.
Model call count: unavailable (token usage updates are not model call evidence).

Tokens and turn/tool counts cover each whole turn by semantic phase label. Wall-clock seconds use that same label; duration seconds cover captured intervals under timing_phase.

### Token attribution by label

| Label | Input | Cached input | Output | Reasoning output | Total | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 1220829 | 1130368 | 9601 | 1139 | 1230430 | 254.212 | 1 | 21 |
| source_generation | 2567534 | 2529024 | 7449 | 844 | 2574983 | 196.438 | 1 | 18 |

| Turn | Token label | Timing bucket | Duration seconds | Wall-clock seconds | Reason |
|---|---|---|---:|---:|---|
| 01a20d4c-cfe4-7ea0-bc83-f86291ce93e8 | prompt_generation | prompt_generation | 139.432 | 254.212 | Generated and validated the UC-03 coding prompt draft. |
| 01a20d53-ebf7-7011-8ba9-185141dab15c | source_generation | source_generation | 129.839 | 196.438 | Implemented the approved UC-03 backend and frontend source changes. |

Timing protocol: `generation_execution_with_separate_sub_prompt_and_repair_v3`.

Sub-prompt Generation seconds cover the complete fixed prompt set. Repair seconds cover source correction, integrated BR/flow/runtime verification and final evidence persistence. A turn with core execution must retain that core token label.

Workflow duration seconds = Prompt execution + first-pass Source execution + Sub-prompt Generation + Repair. Configuration, approvals, dataset resolution, separate audit/runtime and reporting are excluded from duration seconds. Eligible auxiliary turns contribute tokens and wall-clock time to workflow. Pending/missing duration seconds are N/A, not zero. Workflow wall-clock covers selected completed turns to date; it is final only when workflow status is finalized.
