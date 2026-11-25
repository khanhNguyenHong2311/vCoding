---
artifact_type: business-rule-specification
status: Frozen
uc_id: UC-02
uc_name: "Join a Session"
---

# UC-02: Join a Session

## Business Rules

BR-JS-01 - Trusted Join Principal
The request must be authenticated, command.sessionId and command.principalId must match the authenticated RequestContext, and a Principal record must exist matching both command.principalId and command.userId.

BR-JS-02 - Target Session
The command sessionId must match the target session ID, and the session status must not be ENDED.

BR-JS-03 - Command Key
The command idempotencyKey must be non-null and contain at least one non-whitespace character after trimming.

BR-JS-04 - Name
The displayName must be non-null and have a trimmed length between 1 and 50 characters inclusive (preserving internal whitespace).

BR-JS-05 - No Duplicate Membership
No participant in the target session with the same principalId may already have status JOINED.

BR-JS-06 - Capacity
Before joining, the number of JOINED participants must be strictly below 100 for VIDEO_CONFERENCE sessions and strictly below 1000 for LIVE_STREAM sessions.

BR-JS-07 - Created Identity
Joining creates one new Participant record with a non-null generated ID bound to command.sessionId, command.principalId, and command.userId.

BR-JS-08 - Joined Participant
The newly created participant has status JOINED, displayName equal to the trimmed input name, a non-null joinedAt timestamp, leftAt set to null, version initialized to 1, and is appended to session.participants.

BR-JS-09 - Exclusive Role
The participant role is assigned as HOST when command.principalId equals session.designatedHostPrincipalId; otherwise VIEWER for LIVE_STREAM sessions and BROADCASTER for VIDEO_CONFERENCE sessions.

BR-JS-10 - Effective Media
microphoneEnabled and cameraEnabled are enabled only when the assigned role is not VIEWER and the corresponding requested flag in the join command is true.

BR-JS-11 - Host Opens Session
If the joined participant is assigned role HOST, session.hostParticipantId is updated to the new participant ID and session.status becomes LIVE; otherwise both remain unchanged.

BR-JS-12 - Draft Background
command.virtualBackgroundId must either be null or reference an existing VirtualBackground record whose active flag is true.

BR-JS-13 - Initialize Preferences
Joining creates one new MediaPreference for the participant using the requested audio/video/speaker device IDs and virtualBackgroundId with a non-null updatedAt, plus one new ViewPreference initialized to EQUAL_PROMINENCE layout, null focusedParticipantId, null sidePanel, pictureInPicture false, and a non-null updatedAt.

BR-JS-14 - Gateway Identity And Transaction
MutationGateway requires an authenticated RequestContext matching command.principalId and command.sessionId, command.sessionId equal to session.id, a transaction locking session.id at SERIALIZABLE isolation with atomic commit enabled, and a non-null non-blank trimmed idempotencyKey.

BR-JS-15 - Replay Or Dispatch
If a non-expired IdempotencyRecord (expiresAt later than transaction time) already exists for the same principal, session, operation, and idempotencyKey, the gateway skips dispatch (dispatchCount = 0) and leaves session.version unchanged—returning COMPLETED with the stored responseReference if payloadHash matches or REJECTED if it differs. Otherwise it dispatches once (dispatchCount = 1) and increments session.version by 1 only when completed.

BR-JS-16 - Persist Receipt
Whenever a newly dispatched command (dispatchCount = 1) completes (outcome = COMPLETED), the gateway persists one IdempotencyRecord storing principalId, sessionId, operation, idempotencyKey, payloadHash, responseReference, completedAt, and expiresAt set to 24 hours after completedAt.

BR-JS-17 - No Effects On Replay Or Rejection
Whenever dispatchCount is 0 (replay) or outcome is REJECTED, the canonical domain snapshot of session.id (session and all session-owned domain rows, excluding the command journal and immutable response storage) must remain identical to its pre-execution state.

BR-JS-18 - Session Participant Bindings
A session's participants collection matches all Participant records for its ID, all JOINED participants have unique principalId values, and at most one JOINED participant holds the HOST role.

BR-JS-19 - Session Capacity Invariant
Across all JOINED participants, a VIDEO_CONFERENCE session holds at most 100 joined participants, while a LIVE_STREAM session holds at most 1000 joined participants and at most 10 non-VIEWER participants.
