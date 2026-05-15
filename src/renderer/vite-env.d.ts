/// <reference types="vite/client" />

import type {
  ImageGpsInfo,
  SelectImagesPayload,
  WriteGpsPayload,
  WriteGpsResult,
} from '../shared/types'

declare global {
  interface Window {
    gpsApp: {
      readGps(filePath: string): Promise<ImageGpsInfo>
      readManyGps(filePaths: string[]): Promise<ImageGpsInfo[]>
      selectImages(payload: SelectImagesPayload): Promise<string[]>
      writeManyGps(payload: WriteGpsPayload): Promise<WriteGpsResult[]>
    }
  }
}
