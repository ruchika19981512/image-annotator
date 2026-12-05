import { describe, expect, it } from 'vitest'
import { buildExport, fileStamp } from './exportAnnotations'

describe('buildExport', () => {
  it('includes fractions and pixel positions on the original photo', () => {
    const result = buildExport(
      { width: 4000, height: 3000 },
      [{ id: 'a', label: 'crack', x: 0.25, y: 0.5, width: 0.1, height: 0.2 }],
      'photo.jpg',
      new Date('2026-12-05T11:37:00Z'),
    )

    expect(result.image).toEqual({ fileName: 'photo.jpg', width: 4000, height: 3000 })
    expect(result.exportedAt).toBe('2026-12-05T11:37:00.000Z')
    expect(result.annotations[0]).toEqual({
      id: 'a',
      label: 'crack',
      box: { x: 0.25, y: 0.5, width: 0.1, height: 0.2 },
      pixels: { x: 1000, y: 1500, width: 400, height: 600 },
    })
  })
})

describe('fileStamp', () => {
  it('makes a file-name-safe timestamp without colons', () => {
    expect(fileStamp(new Date('2026-12-05T11:37:00Z'))).toBe('2026-12-05T11-37-00')
  })
})