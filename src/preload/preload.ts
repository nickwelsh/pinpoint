import { contextBridge, ipcRenderer } from 'electron'
import {
  GPS_READ,
  GPS_READ_MANY,
  GPS_SELECT_IMAGES,
  GPS_WRITE_MANY,
  type SelectImagesPayload,
  type WriteGpsPayload,
} from '../shared/types'

contextBridge.exposeInMainWorld('gpsApp', {
  readGps: (filePath: string) => ipcRenderer.invoke(GPS_READ, filePath),
  readManyGps: (filePaths: string[]) => ipcRenderer.invoke(GPS_READ_MANY, filePaths),
  selectImages: (payload: SelectImagesPayload) =>
    ipcRenderer.invoke(GPS_SELECT_IMAGES, payload),
  writeManyGps: (payload: WriteGpsPayload) => ipcRenderer.invoke(GPS_WRITE_MANY, payload),
})
