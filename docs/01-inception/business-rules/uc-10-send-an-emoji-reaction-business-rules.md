---
artifact_type: business-rule-specification
status: Frozen
uc_id: UC-10
uc_name: "Send an Emoji Reaction"
---

# UC-10: Send an Emoji Reaction

## Business Rules

BR-SER-01 - Authenticated Membership
Sending an emoji reaction requires an authenticated RequestContext matching command.sessionId and command.participantId, backed by a JOINED Participant matching participantId, principalId, and sessionId.

BR-SER-02 - Target Session
command.sessionId must match the target session.id and the session status must not be ENDED.

BR-SER-03 - Command Key
command.idempotencyKey must be non-null and contain at least one non-whitespace character after trimming.

BR-SER-04 - Created Identity
Sending a reaction persists one new ReactionEvent with a non-null generated ID bound to command.sessionId and command.participantId.

BR-SER-05 - Reaction Value
The persisted ReactionEvent records reaction equal to command.reaction, a non-null createdAt timestamp, and sequence equal to session.version@pre + 1.

BR-SER-06 - Participation Unaffected
Sending a reaction must not create, modify, or delete any Participant records.

BR-SER-07 - No Implicit Stage Request
Sending a reaction must not create, modify, or delete any StageRequest records.
