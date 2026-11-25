---
artifact_type: business-rule-specification
status: Frozen
uc_id: UC-01
uc_name: "Review Join Preview and Permissions"
---

# UC-01: Review Join Preview and Permissions

## Business Rules

BR-RJPP-01 - Permission And Hardware
The preview state enables the camera only when camera permission is GRANTED, a camera device is available, and camera access was requested; similarly, it enables the microphone only when microphone permission is GRANTED, a microphone device is available, and microphone access was requested.

BR-RJPP-02 - Viewer Preview Muted
When the participant role is VIEWER, both cameraEnabled and microphoneEnabled in the preview state must remain false.

BR-RJPP-03 - Name Readiness
The preview isReadyToJoin flag is true if and only if displayName is non-null and its trimmed length (excluding leading and trailing whitespace) is between 1 and 50 characters inclusive.

BR-RJPP-04 - Preview Key
The resulting preview state must preserve participantKey equal to command.participantKey.

BR-RJPP-05 - Camera Denied State
Whenever cameraPermission is anything other than GRANTED, cameraEnabled must remain false.

BR-RJPP-06 - Microphone Denied State
Whenever microphonePermission is anything other than GRANTED, microphoneEnabled must remain false.

BR-RJPP-07 - Client Local Preview
Join-preview preparation is strictly client-local and must not create, modify, or delete any persisted Participant, MediaPreference, or ViewPreference records.
