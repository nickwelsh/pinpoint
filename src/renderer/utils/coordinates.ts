export function parseCoordinateInput(value: string): number | null {
  const parsed = parseFloat(value.trim())

  return Number.isNaN(parsed) ? null : parsed
}

export function isValidLatitude(value: number): boolean {
  return Number.isFinite(value) && value >= -90 && value <= 90
}

export function isValidLongitude(value: number): boolean {
  return Number.isFinite(value) && value >= -180 && value <= 180
}
