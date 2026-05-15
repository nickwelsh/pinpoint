export const SUPPORTED_IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.heic',
  '.heif',
  '.tif',
  '.tiff',
  '.png',
  '.dng',
  '.arw',
  '.cr2',
  '.cr3',
  '.nef',
  '.raf',
  '.orf',
  '.rw2',
])

type ElectronFile = File & {
  path?: string
}

export function getFilename(filePath: string): string {
  return filePath.split(/[\\/]/).pop() ?? filePath
}

export function isSupportedImagePath(filePath: string): boolean {
  const filename = getFilename(filePath).toLowerCase()
  const dotIndex = filename.lastIndexOf('.')

  if (dotIndex === -1) {
    return false
  }

  return SUPPORTED_IMAGE_EXTENSIONS.has(filename.slice(dotIndex))
}

export function dedupeFilePaths(existing: string[], incoming: string[]): string[] {
  const seen = new Set(existing)
  const newPaths: string[] = []

  for (const filePath of incoming) {
    if (seen.has(filePath)) {
      continue
    }

    seen.add(filePath)
    newPaths.push(filePath)
  }

  return newPaths
}

export function extractFilePaths(files: FileList | File[]): string[] {
  return Array.from(files)
    .map((file) => (file as ElectronFile).path)
    .filter((filePath): filePath is string => Boolean(filePath))
}
