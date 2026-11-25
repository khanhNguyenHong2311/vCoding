# UC-14 Initial Source Findings (sha256:d3a9fc7d65c25cd55c21abf5f360887c3220515108b886ceef07d436f89258a5)

## DEF-UC14-01 (BR-CSL-01: Non Null Layout And PiP)
- File: `finalsource/be/src/modules/sessions/dto/update-preferences.dto.ts` (lines 32-46)
  - `layout?: SessionLayout` and `pictureInPicture?: boolean` use `@IsOptional()`, which skips `@IsEnum` and `@IsBoolean` validation when JSON supplies explicit `null` (`{"layout": null}`, `{"pictureInPicture": null}`).
- File: `finalsource/be/src/modules/sessions/sessions.service.ts` (lines 483-485)
  - `const pictureInPicture = dto.pictureInPicture ?? Boolean(view.picture_in_picture);`
  - `const nextLayout = dto.layout ?? String(view.layout);`
  - Explicit `null` silently falls back to the previous DB value and returns HTTP 200 instead of rejecting `400`/`422`.

## DEF-UC14-02 (AF-1: Enable picture-in-picture)
- File: `finalsource/fe/src/App.tsx` (lines 766-782, 1257-1260)
  - Clicking `Enable Picture-in-Picture` invokes `togglePip()`, which gates strictly on `videoRef.current && typeof videoRef.current.requestPictureInPicture === 'function'`.
  - When no `<video>` stream is active (`cameraEnabled === false`, default joined session), `togglePip()` exits early with `setMenuNotice('Picture-in-Picture requires an active video stream.')` without calling `updateViewPreferences({ pictureInPicture: true })` or rendering an in-app Picture-in-Picture view.

## DEF-UC14-03 (AF-2: Open or close a side panel)
- File: `finalsource/fe/src/App.tsx` (lines 594-627, 1227-1252)
  - Selecting `Chat`, `Participants`, `Settings`, or `Close side panel` under `Side panel` in Session Menu calls `updateViewPreferences({ sidePanel })` (`PATCH .../preferences` -> HTTP 200), updating `viewPreference.sidePanel` and menu radio highlights, **but never opens, switches, or closes `chatOpen` / `participantsOpen` or any Settings panel on screen** (and no `SETTINGS` side panel UI exists in `App.tsx`).
