## Observed workflow metrics

Status: open

| Scope | Input | Cached input | Output | Reasoning output | Total | Duration seconds | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 872361 | 804864 | 8265 | 1155 | 880626 | 119.328 | 217.925 | 1 | 18 |
| source_generation | 3333924 | 3284352 | 8571 | 1333 | 3342495 | 135.677 | 252.994 | 1 | 25 |
| sub_prompt_generation | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| repair | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| workflow | 4206285 | 4089216 | 16836 | 2488 | 4223121 | N/A | 470.919 | 2 | 43 |

Cached input is included in input; reasoning output is included in output.
Duration seconds sum captured work intervals. Wall-clock seconds sum rollout durations of the same turns as tokens. Waiting between turns and measurement/report/export turns are excluded; Allow/Deny waits within selected turns are included.
Model call count: unavailable (token usage updates are not model call evidence).

Tokens and turn/tool counts cover each whole turn by semantic phase label. Wall-clock seconds use that same label; duration seconds cover captured intervals under timing_phase.

### Token attribution by label

| Label | Input | Cached input | Output | Reasoning output | Total | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 872361 | 804864 | 8265 | 1155 | 880626 | 217.925 | 1 | 18 |
| source_generation | 3333924 | 3284352 | 8571 | 1333 | 3342495 | 252.994 | 1 | 25 |

| Turn | Token label | Timing bucket | Duration seconds | Wall-clock seconds | Reason |
|---|---|---|---:|---:|---|
| 01a20cde-5496-73e1-acab-8e91ead11e50 | prompt_generation | prompt_generation | 119.328 | 217.925 | Generated and validated the UC-08 coding prompt draft. |
| 01a20cee-b8da-7f20-a6be-7fdf82628b0b | source_generation | source_generation | 135.677 | 252.994 | Implemented the approved UC-08 backend and frontend source changes. |

Timing protocol: `generation_execution_with_separate_sub_prompt_and_repair_v3`.

Sub-prompt Generation seconds cover the complete fixed prompt set. Repair seconds cover source correction, integrated BR/flow/runtime verification and final evidence persistence. A turn with core execution must retain that core token label.

Workflow duration seconds = Prompt execution + first-pass Source execution + Sub-prompt Generation + Repair. Configuration, approvals, dataset resolution, separate audit/runtime and reporting are excluded from duration seconds. Eligible auxiliary turns contribute tokens and wall-clock time to workflow. Pending/missing duration seconds are N/A, not zero. Workflow wall-clock covers selected completed turns to date; it is final only when workflow status is finalized.
