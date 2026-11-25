---
artifact_type: business-rule-specification
status: Frozen
uc_id: UC-08
uc_name: "View Session Participants"
---

# UC-08: View Session Participants

## Business Rules

BR-VSP-01 - Authenticated Membership
Listing participants requires an authenticated RequestContext matching query.sessionId and query.requesterParticipantId, backed by a JOINED Participant matching requesterParticipantId, RequestContext.principalId, and query.sessionId.

BR-VSP-02 - Page Input
query.sessionId must match session.id, session.status must not be ENDED, query.pageSize must be between 1 and 50 inclusive, and any supplied cursor must be validly decoded, signed, and bound to session.id and the 'participants' collection.

BR-VSP-03 - Participant Page
The returned ParticipantPage provides a live keyset slice ordered ascending by (joinedAt, id), containing at most query.pageSize items all belonging to session.id with status JOINED (and nextCursor null when exhausted).

BR-VSP-04 - State Reader
Reading session state requires an authenticated RequestContext matching session.id and participant.id (with matching principalId and sessionId), where either participant.status is JOINED or session.status is ENDED, and any supplied reactionCursor is a valid signed cursor for session.id and 'reactions'.

BR-VSP-05 - State Snapshot
The returned SessionState contains the session, selfParticipant, associated LiveStream (or null), latest Recording ordered by (createdAt, id) including terminal records (or null), active ContentShare for the session (or null), and the caller's MediaPreference and ViewPreference.

BR-VSP-06 - State Audience
SessionState.stageRequests includes all StageRequest records in the session when the caller is HOST, or only the caller's own requests otherwise; reactions includes up to 50 reaction events in ascending sequence from reactionCursor, and nextReactionCursor retains a high-water mark even when no new events are returned.

BR-VSP-07 - Unique Roster Entries
All participant entries returned in a participant page must have distinct id values.
