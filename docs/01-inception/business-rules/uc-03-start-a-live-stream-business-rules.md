---
artifact_type: business-rule-specification
status: Frozen
uc_id: UC-03
uc_name: "Start a Live Stream"
---

# UC-03: Start a Live Stream

## Business Rules

BR-SLS-01 - Authenticated Membership
The requester must be authenticated, belong to the requested session, and be a joined participant with the HOST role. The requester's identity must match the authenticated principal, and the participant must be associated with the specified session.

BR-SLS-02 - Target Session
The requested session must match the provided session, and the session must not have ended.

BR-SLS-03 - Command Key
The control request must contain an idempotency key that is neither null nor empty or whitespace-only.

BR-SLS-04 - Stream Target and Version
The request must perform the START action on a session of type LIVE_STREAM whose status is LIVE. The target stream must belong to that session, and the expected stream version specified in the request must match the current version.

BR-SLS-05 - Same Stream Version
Upon successful processing, the returned result must be the updated stream object, and its version must increase by exactly one compared with its version before processing.

BR-SLS-06 - Ready Only
A livestream must be in the READY state before a start request can be processed.

BR-SLS-07 - Starting
When the start request is processed, the stream must transition to the STARTING state, and its endedAt timestamp must remain unset.

BR-SLS-08 - Provider Completion Target
The completion request must come from an authenticated streaming provider and match the target session and stream. The resource ID must identify the target stream, and the expected version must match the stream's current version. The stream must be in the STARTING state, the session must be LIVE, and the operation must be performed under a transaction that locks the target session and commits atomically.

BR-SLS-09 - Provider Completion State
Upon processing the provider completion, the stream and session versions must each increase by exactly one. If the provider reports success, the stream must transition to LIVE and its startedAt timestamp must be set. Otherwise, the stream must return to READY.
