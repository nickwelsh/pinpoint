import { describe, expect, it } from 'vitest'
import {
  isValidLatitude,
  isValidLongitude,
  parseCoordinateInput,
} from './coordinates'

describe('coordinate utils', () => {
  it('accepts latitude bounds and zero', () => {
    expect(isValidLatitude(-90)).toBe(true)
    expect(isValidLatitude(0)).toBe(true)
    expect(isValidLatitude(90)).toBe(true)
  })

  it('rejects invalid latitude values', () => {
    for (const value of [-90.1, 90.1, NaN, Infinity, -Infinity]) {
      expect(isValidLatitude(value)).toBe(false)
    }
  })

  it('accepts longitude bounds and zero', () => {
    expect(isValidLongitude(-180)).toBe(true)
    expect(isValidLongitude(0)).toBe(true)
    expect(isValidLongitude(180)).toBe(true)
  })

  it('rejects invalid longitude values', () => {
    for (const value of [-180.1, 180.1, NaN, Infinity, -Infinity]) {
      expect(isValidLongitude(value)).toBe(false)
    }
  })

  it('parses coordinate input', () => {
    expect(parseCoordinateInput('37.5')).toBe(37.5)
    expect(parseCoordinateInput('  -122.4  ')).toBe(-122.4)
    expect(parseCoordinateInput('abc')).toBeNull()
    expect(parseCoordinateInput('')).toBeNull()
  })
})
