import { exiftool } from 'exiftool-vendored'
import path from 'node:path'
import type { GpsCoordinates, ImageGpsInfo, WriteGpsResult } from '../shared/types'

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export async function readGps(filePath: string): Promise<ImageGpsInfo> {
  const filename = path.basename(filePath)
  const tags = await exiftool.read(filePath)
  const rawLat = tags.GPSLatitude
  const rawLon = tags.GPSLongitude

  if (typeof rawLat !== 'number' || typeof rawLon !== 'number') {
    return {
      filePath,
      filename,
      coordinates: null,
    }
  }

  // Apply hemisphere sign: ExifTool stores absolute values + ref tags
  const latitude = tags.GPSLatitudeRef === 'S' ? -Math.abs(rawLat) : Math.abs(rawLat)
  const longitude = tags.GPSLongitudeRef === 'W' ? -Math.abs(rawLon) : Math.abs(rawLon)

  return {
    filePath,
    filename,
    coordinates: { latitude, longitude },
  }
}

export async function readManyGps(filePaths: string[]): Promise<ImageGpsInfo[]> {
  return Promise.all(
    filePaths.map(async (filePath) => {
      try {
        return await readGps(filePath)
      } catch (error) {
        return {
          filePath,
          filename: path.basename(filePath),
          coordinates: null,
          error: errorMessage(error),
        }
      }
    }),
  )
}

export async function writeGps(
  filePath: string,
  coordinates: GpsCoordinates,
): Promise<WriteGpsResult> {
  const filename = path.basename(filePath)

  try {
    await exiftool.write(filePath, {
      GPSLatitude: coordinates.latitude,
      GPSLongitude: coordinates.longitude,
      GPSLatitudeRef: coordinates.latitude >= 0 ? 'N' : 'S',
      GPSLongitudeRef: coordinates.longitude >= 0 ? 'E' : 'W',
    })

    return {
      filePath,
      filename,
      success: true,
    }
  } catch (error) {
    return {
      filePath,
      filename,
      success: false,
      error: errorMessage(error),
    }
  }
}

export async function closeExifTool(): Promise<void> {
  await exiftool.end()
}
