# GPS Utility

Desktop utility for copying GPS coordinates into batches of image files.

## Prerequisites

- Node.js 18+
- pnpm

## Install

```sh
cd gps-utility && pnpm install
```

## Dev

```sh
pnpm run dev
```

## Build

```sh
pnpm run build
```

## Typecheck

```sh
pnpm run typecheck
```

## Tests

```sh
pnpm test
```

## Supported Images

- `.jpg`
- `.jpeg`
- `.heic`
- `.heif`
- `.tif`
- `.tiff`
- `.png`
- `.dng`
- `.arw`
- `.cr2`
- `.cr3`
- `.nef`
- `.raf`
- `.orf`
- `.rw2`

## How It Works

Drop target images to read current GPS metadata. Drop one GPS-tagged reference image or enter latitude and longitude manually, then apply active coordinates to all target images. Each write reports success or failure per file, with a final succeeded/failed count.

## Safety

ExifTool creates `_original` backup files next to edited images. See [VERIFY.md](./VERIFY.md) for verification steps.

## Known Limitations

- No `.3fr` writes; ExifTool reports Hasselblad 3FR writing unsupported
- No map picker
- No reverse geocoding
- No GPX
- No undo
- No thumbnails
- No time-based matching
- No installer polish
- No automatic backup cleanup
