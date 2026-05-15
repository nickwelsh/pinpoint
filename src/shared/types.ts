export const GPS_READ = 'gps:read'
export const GPS_READ_MANY = 'gps:read-many'
export const GPS_WRITE_MANY = 'gps:write-many'
export const GPS_SELECT_IMAGES = 'gps:select-images'

export type GpsCoordinates = {
  latitude: number
  longitude: number
}

export type ImageGpsInfo = {
  filePath: string
  filename: string
  coordinates: GpsCoordinates | null
  error?: string
}

export type WriteGpsPayload = {
  filePaths: string[]
  latitude: number
  longitude: number
}

export type SelectImagesPayload = {
  multiple: boolean
  title: string
}

export type WriteGpsResult = {
  filePath: string
  filename: string
  success: boolean
  error?: string
}

export type ImageGpsUpdate = {
  filePath: string
  coordinates: GpsCoordinates
}
