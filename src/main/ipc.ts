import { BrowserWindow, dialog, ipcMain } from 'electron'
import type { OpenDialogOptions } from 'electron'
import path from 'node:path'
import {
  GPS_READ,
  GPS_READ_MANY,
  GPS_SELECT_IMAGES,
  GPS_WRITE_MANY,
  type SelectImagesPayload,
  type WriteGpsPayload,
} from '../shared/types'
import { readGps, readManyGps, writeGps } from './exif'

function hasValidCoordinates(payload: WriteGpsPayload): boolean {
  const { latitude, longitude } = payload

  return (
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  )
}

export function registerIpcHandlers(): void {
  ipcMain.handle(GPS_READ, (_, filePath: string) => readGps(filePath))
  ipcMain.handle(GPS_READ_MANY, (_, filePaths: string[]) => readManyGps(filePaths))
  ipcMain.handle(GPS_SELECT_IMAGES, async (event, payload: SelectImagesPayload) => {
    const window = BrowserWindow.fromWebContents(event.sender) ?? undefined
    const options = {
      title: payload.title,
      properties: payload.multiple ? ['openFile', 'multiSelections'] : ['openFile'],
      filters: [
        {
          name: 'Images',
          extensions: [
            'jpg',
            'jpeg',
            'heic',
            'heif',
            'tif',
            'tiff',
            'png',
            'dng',
            'arw',
            'cr2',
            'cr3',
            'nef',
            'raf',
            'orf',
            'rw2',
          ],
        },
      ],
    } satisfies OpenDialogOptions
    const result = window
      ? await dialog.showOpenDialog(window, options)
      : await dialog.showOpenDialog(options)

    return result.canceled ? [] : result.filePaths
  })
  ipcMain.handle(GPS_WRITE_MANY, (_, payload: WriteGpsPayload) => {
    if (!hasValidCoordinates(payload)) {
      return payload.filePaths.map((filePath) => ({
        filePath,
        filename: path.basename(filePath),
        success: false,
        error: 'Invalid coordinates',
      }))
    }

    return Promise.all(
      payload.filePaths.map((filePath) =>
        writeGps(filePath, {
          latitude: payload.latitude,
          longitude: payload.longitude,
        }),
      ),
    )
  })
}
