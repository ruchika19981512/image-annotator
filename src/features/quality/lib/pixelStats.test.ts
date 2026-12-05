import { describe, expect, it } from 'vitest'
import { average, toGray } from './pixelStats'

describe('toGray', () => {
  it('turns colours into brightness the way eyes see them', () => {
    const data = new Uint8ClampedArray([
      255, 255, 255, 255, // white
      0, 0, 0, 255, // black
      0, 255, 0, 255, // pure green
    ])

    const gray = toGray(data)

    expect(gray[0]).toBeCloseTo(255)
    expect(gray[1]).toBe(0)
    expect(gray[2]).toBeCloseTo(0.587 * 255)
  })
})

describe('average', () => {
  it('returns the mean value', () => {
    expect(average(new Float32Array([10, 20, 30]))).toBe(20)
  })

  it('returns 0 for an empty list instead of NaN', () => {
    expect(average(new Float32Array([]))).toBe(0)
  })
})