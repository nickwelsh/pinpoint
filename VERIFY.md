# ExifTool Verification

Run from `gps-utility/`:

```sh
node scripts/verify-exif.mjs
```

Expected healthy result: every check prints `PASS`.

Current observed result on May 15, 2026: write succeeds and backup is created, but re-read returns longitude `122.4194` instead of `-122.4194`. CLI ExifTool also shows `GPS Longitude Ref: East` after wrapper write.

## What It Checks

- `fixtures/no-gps.jpg` reads with `coordinates: null`.
- `fixtures/to-write.jpg` is copied from `no-gps.jpg` before each run.
- `writeGps` writes `37.7749, -122.4194`.
- Re-read coordinates match within `0.0001`.
- ExifTool creates `fixtures/to-write.jpg_original`.
- Missing file read through `readManyGps` returns per-file `error`; process does not crash.

## Manual App Check

1. Keep original camera photos outside `fixtures/`.
2. Copy real camera photos into a scratch folder.
3. Start app with `pnpm run dev`.
4. Drop copied photos into app; confirm GPS reads correctly.
5. Use one iPhone GPS-tagged reference photo; confirm app reads source coordinates.
6. Apply reference coordinates to copied target photos.
7. Re-open copied target photos in app; confirm GPS matches reference.
8. Check target photo folder for `_original` backup files.

## Backup Note

`exiftool-vendored` uses ExifTool default write behavior here. Writes keep original file as `<filename>_original`. Delete backup only after user confirms modified image is correct.
