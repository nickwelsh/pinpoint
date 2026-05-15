# GPS Utility MVP Acceptance Checklist

Purpose: manual test guide to confirm v1 works before considering it done.

## Preconditions

- [ ] 5+ copied camera photos with no GPS metadata ready.
- [ ] 1 copied iPhone/GPS photo ready.
- [ ] App running in dev mode with `pnpm run dev`.
- [ ] All files are test copies, not originals.

## 1. Target Image Drop

- [ ] Drag 5+ target images into "Drop target images".
- [ ] Verify each image shows filename.
- [ ] Verify each image shows GPS status: "No GPS data" for no GPS, or existing coordinates for existing GPS.
- [ ] Pass
- [ ] Fail

## 2. Reference Image Drop

- [ ] Drag 1 iPhone/GPS reference photo into "Drop reference image here".
- [ ] Verify filename shows.
- [ ] Verify latitude and longitude are extracted and shown.
- [ ] Verify active coordinates update to reference coordinates.
- [ ] Pass
- [ ] Fail

## 3. Apply GPS

- [ ] Click "Apply GPS to Images".
- [ ] Verify write results show each target file.
- [ ] Verify summary says `Done: N succeeded, 0 failed`.
- [ ] Pass
- [ ] Fail

## 4. Re-Drop Written Targets

- [ ] Restart app or use a fresh target list.
- [ ] Re-drop same target images.
- [ ] Verify each image now shows written GPS coordinates.
- [ ] Verify coordinates match reference coordinates.
- [ ] Pass
- [ ] Fail

## 5. One-Bad-File Test

- [ ] Drop valid target images plus one invalid or unreadable file.
- [ ] Apply GPS to images.
- [ ] Verify valid images still succeed.
- [ ] Verify bad file shows failed/error result.
- [ ] Verify app does not crash.
- [ ] Pass
- [ ] Fail

## 6. Manual Coordinate Test

- [ ] Skip reference image.
- [ ] Drop target images.
- [ ] Type valid latitude and longitude manually.
- [ ] Verify active coordinates show entered values.
- [ ] Click "Apply GPS to Images".
- [ ] Verify `Done: N succeeded, 0 failed`.
- [ ] Re-drop images and verify written GPS coordinates.
- [ ] Pass
- [ ] Fail

## 7. Invalid Coordinate Test

- [ ] Type out-of-range latitude, such as `91`.
- [ ] Verify latitude error shows.
- [ ] Verify "Apply GPS to Images" stays disabled.
- [ ] Type out-of-range longitude, such as `181`.
- [ ] Verify longitude error shows.
- [ ] Verify "Apply GPS to Images" stays disabled.
- [ ] Pass
- [ ] Fail

## Backup Note

ExifTool creates `_original` backup files next to edited images. Keep them until modified images are verified.
