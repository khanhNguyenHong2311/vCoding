## Observed workflow metrics

Status: open

| Scope | Input | Cached input | Output | Reasoning output | Total | Duration seconds | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 1039489 | 963968 | 8011 | 1202 | 1047500 | 130.624 | 218.359 | 1 | 19 |
| source_generation | 1372194 | 1350400 | 6679 | 642 | 1378873 | 84.043 | 168.259 | 1 | 12 |
| sub_prompt_generation | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| repair | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| workflow | 2411683 | 2314368 | 14690 | 1844 | 2426373 | N/A | 386.618 | 2 | 31 |

Cached input is included in input; reasoning output is included in output.
Duration seconds sum captured work intervals. Wall-clock seconds sum rollout durations of the same turns as tokens. Waiting between turns and measurement/report/export turns are excluded; Allow/Deny waits within selected turns are included.
Model call count: unavailable (token usage updates are not model call evidence).

Tokens and turn/tool counts cover each whole turn by semantic phase label. Wall-clock seconds use that same label; duration seconds cover captured intervals under timing_phase.

### Token attribution by label

| Label | Input | Cached input | Output | Reasoning output | Total | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 1039489 | 963968 | 8011 | 1202 | 1047500 | 218.359 | 1 | 19 |
| source_generation | 1372194 | 1350400 | 6679 | 642 | 1378873 | 168.259 | 1 | 12 |

| Turn | Token label | Timing bucket | Duration seconds | Wall-clock seconds | Reason |
|---|---|---|---:|---:|---|
| 01a20c53-1a6c-7f31-b83a-0bf0ca8017c3 | prompt_generation | prompt_generation | 130.624 | 218.359 | Generated and validated the UC-01 coding prompt Draft. |
| 01a20c58-72be-7870-930a-7734c0be61e5 | source_generation | source_generation | 84.043 | 168.259 | Implemented the approved UC-01 prompt in the frontend source. |

Timing protocol: `generation_execution_with_separate_sub_prompt_and_repair_v3`.

Sub-prompt Generation seconds cover the complete fixed prompt set. Repair seconds cover source correction, integrated BR/flow/runtime verification and final evidence persistence. A turn with core execution must retain that core token label.

Workflow duration seconds = Prompt execution + first-pass Source execution + Sub-prompt Generation + Repair. Configuration, approvals, dataset resolution, separate audit/runtime and reporting are excluded from duration seconds. Eligible auxiliary turns contribute tokens and wall-clock time to workflow. Pending/missing duration seconds are N/A, not zero. Workflow wall-clock covers selected completed turns to date; it is final only when workflow status is finalized.
