---
artifact_type: business-rule-specification
status: Frozen
uc_id: UC-14
uc_name: "Change Session Layout"
---

# UC-14: Change Session Layout

## Business Rules

BR-CSL-01 - Non Null Layout And Pi P
Whenever layout presence is indicated (hasLayout), layout must not be null; whenever pictureInPicture presence is indicated (hasPictureInPicture), pictureInPicture must not be null.

BR-CSL-02 - Presenter Layout
Changing the layout to PRESENTER is allowed only when an ACTIVE ContentShare record exists in the target session.

BR-CSL-03 - Panel Values
Whenever sidePanel presence is indicated (hasSidePanel), sidePanel must be null, 'CHAT', 'PARTICIPANTS', or 'SETTINGS'.

BR-CSL-04 - Layout Patch
After updating preferences, view.layout is updated to command.layout when hasLayout is true, or preserves its previous value otherwise.

BR-CSL-05 - Pi P Patch
After updating preferences, view.pictureInPicture is updated to command.pictureInPicture when hasPictureInPicture is true, or preserves its previous value otherwise.

BR-CSL-06 - Pi P Clears Panel
Whenever view.pictureInPicture becomes true after the update, view.sidePanel must be cleared to null.

BR-CSL-07 - Panel Patch
Whenever view.pictureInPicture is false after the update, view.sidePanel is set to command.sidePanel when hasSidePanel is true, or preserves its previous value otherwise.
