import { describe, expect, it } from 'vitest'
import { dedupeFilePaths, isSupportedImagePath } from './files'

describe('file utils', () => {
  it('matches supported image extensions case-insensitively', () => {
    for (const extension of ['.jpg', '.jpeg', '.heic', '.HEIC', '.JPG']) {
      expect(isSupportedImagePath(extension)).toBe(true)
    }
  })

  it('rejects unsupported image extensions', () => {
    for (const extension of ['.3fr', '.3FR', '.txt', '.pdf', '.mp4']) {
      expect(isSupportedImagePath(extension)).toBe(false)
    }
  })

  it('dedupes incoming paths already present in existing paths', () => {
    expect(dedupeFilePaths(['/a/b.jpg'], ['/a/b.jpg', '/c/d.jpg'])).toEqual([
      '/c/d.jpg',
    ])
  })

  it('returns all incoming paths when existing paths are empty', () => {
    const incoming = ['/a/b.jpg', '/c/d.jpg', '/e/f.jpg']

    expect(dedupeFilePaths([], incoming)).toEqual(incoming)
  })
})
