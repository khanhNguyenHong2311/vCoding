## Observed workflow metrics

Status: open

| Scope | Input | Cached input | Output | Reasoning output | Total | Duration seconds | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 1277070 | 1193088 | 9659 | 1036 | 1286729 | 173.995 | 268.523 | 1 | 21 |
| source_generation | 2424467 | 2382592 | 7822 | 1175 | 2432289 | 115.915 | 234.819 | 1 | 18 |
| sub_prompt_generation | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| repair | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| workflow | 3701537 | 3575680 | 17481 | 2211 | 3719018 | N/A | 503.342 | 2 | 39 |

Cached input is included in input; reasoning output is included in output.
Duration seconds sum captured work intervals. Wall-clock seconds sum rollout durations of the same turns as tokens. Waiting between turns and measurement/report/export turns are excluded; Allow/Deny waits within selected turns are included.
Model call count: unavailable (token usage updates are not model call evidence).

Tokens and turn/tool counts cover each whole turn by semantic phase label. Wall-clock seconds use that same label; duration seconds cover captured intervals under timing_phase.

### Token attribution by label

| Label | Input | Cached input | Output | Reasoning output | Total | Wall-clock seconds | Turns | Tool calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| prompt_generation | 1277070 | 1193088 | 9659 | 1036 | 1286729 | 268.523 | 1 | 21 |
| source_generation | 2424467 | 2382592 | 7822 | 1175 | 2432289 | 234.819 | 1 | 18 |

| Turn | Token label | Timing bucket | Duration seconds | Wall-clock seconds | Reason |
|---|---|---|---:|---:|---|
| 01a20ca8-f395-7450-a7e3-5f19acd27cfa | prompt_generation | prompt_generation | 173.995 | 268.523 | Generated and persisted the UC-02 coding prompt draft. |
| 01a20cae-7e61-7d90-a4e0-728e3ba90a43 | source_generation | source_generation | 115.915 | 234.819 | Implemented the approved UC-02 prompt under finalsource and captured source-generation timing. |

Timing protocol: `generation_execution_with_separate_sub_prompt_and_repair_v3`.

Sub-prompt Generation seconds cover the complete fixed prompt set. Repair seconds cover source correction, integrated BR/flow/runtime verification and final evidence persistence. A turn with core execution must retain that core token label.

Workflow duration seconds = Prompt execution + first-pass Source execution + Sub-prompt Generation + Repair. Configuration, approvals, dataset resolution, separate audit/runtime and reporting are excluded from duration seconds. Eligible auxiliary turns contribute tokens and wall-clock time to workflow. Pending/missing duration seconds are N/A, not zero. Workflow wall-clock covers selected completed turns to date; it is final only when workflow status is finalized.
