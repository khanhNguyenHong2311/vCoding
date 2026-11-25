## Observed workflow metrics

Status: open

| Scope | Input | Cached input | Output | Reasoning output | Total | Duration seconds | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 651594 | 596352 | 8108 | 938 | 659702 | 98.743 | 217.452 | 1 | 13 |
| source_generation | 2015947 | 1964160 | 7642 | 1077 | 2023589 | 103.624 | 205.203 | 1 | 18 |
| sub_prompt_generation | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| repair | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| workflow | 2667541 | 2560512 | 15750 | 2015 | 2683291 | N/A | 422.655 | 2 | 31 |

Cached input is included in input; reasoning output is included in output.
Duration seconds sum captured work intervals. Wall-clock seconds sum rollout durations of the same turns as tokens. Waiting between turns and measurement/report/export turns are excluded; Allow/Deny waits within selected turns are included.
Model call count: unavailable (token usage updates are not model call evidence).

Tokens and turn/tool counts cover each whole turn by semantic phase label. Wall-clock seconds use that same label; duration seconds cover captured intervals under timing_phase.

### Token attribution by label

| Label | Input | Cached input | Output | Reasoning output | Total | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 651594 | 596352 | 8108 | 938 | 659702 | 217.452 | 1 | 13 |
| source_generation | 2015947 | 1964160 | 7642 | 1077 | 2023589 | 205.203 | 1 | 18 |

| Turn | Token label | Timing bucket | Duration seconds | Wall-clock seconds | Reason |
|---|---|---|---:|---:|---|
| 01a20d35-5232-7553-86cf-2c24a959b49f | prompt_generation | prompt_generation | 98.743 | 217.452 | Generate and validate the UC-10 coding prompt draft. |
| 01a20d3b-81b8-74c0-bf18-38c4dbc0562b | source_generation | source_generation | 103.624 | 205.203 | Implement the approved UC-10 backend and frontend source changes. |

Timing protocol: `generation_execution_with_separate_sub_prompt_and_repair_v3`.

Sub-prompt Generation seconds cover the complete fixed prompt set. Repair seconds cover source correction, integrated BR/flow/runtime verification and final evidence persistence. A turn with core execution must retain that core token label.

Workflow duration seconds = Prompt execution + first-pass Source execution + Sub-prompt Generation + Repair. Configuration, approvals, dataset resolution, separate audit/runtime and reporting are excluded from duration seconds. Eligible auxiliary turns contribute tokens and wall-clock time to workflow. Pending/missing duration seconds are N/A, not zero. Workflow wall-clock covers selected completed turns to date; it is final only when workflow status is finalized.
