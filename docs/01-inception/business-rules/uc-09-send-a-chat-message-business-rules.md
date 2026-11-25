---
artifact_type: business-rule-specification
status: Frozen
uc_id: UC-09
uc_name: "Send a Chat Message"
---

# UC-09: Send a Chat Message

## Business Rules

BR-SCM-01 - Authenticated Membership
Sending a chat message requires an authenticated RequestContext matching command.sessionId and command.senderParticipantId, backed by a JOINED Participant matching senderParticipantId, principalId, and sessionId.

BR-SCM-02 - Target Session
command.sessionId must match the target session.id and the session status must not be ENDED.

BR-SCM-03 - Command Key
command.idempotencyKey must be non-null and contain at least one non-whitespace character after trimming.

BR-SCM-04 - Message Body
command.body must be non-null and have a trimmed length between 1 and 1000 characters inclusive (preserving internal whitespace).

BR-SCM-05 - Created Identity
Sending creates one new ChatMessage record with a non-null generated ID bound to command.sessionId and command.senderParticipantId.

BR-SCM-06 - Message Value
The persisted ChatMessage stores body equal to the trimmed command.body, a non-null sentAt timestamp, and sequence equal to session.version@pre + 1.

BR-SCM-07 - Authenticated Membership
Listing chat messages requires an authenticated RequestContext matching query.sessionId and query.requesterParticipantId, backed by a JOINED Participant matching requesterParticipantId, principalId, and sessionId.

BR-SCM-08 - Message Page Input
query.sessionId must match session.id, session.status must not be ENDED, query.pageSize must be between 1 and 50 inclusive, and any supplied cursor must be a valid signed cursor bound to session.id and the 'messages' collection.

BR-SCM-09 - Message History
Listing messages returns the ascending-sequence MessagePage for session.id up to query.pageSize items, where every message belongs to session.id.
