import { describe, expect, it } from 'vitest'
import { average, sharpnessPercent, toGray } from './pixelStats'

// A square image where every row is the same, so the values only change left to right
function makeImage(row: number[]): Float32Array {
  const size = row.length
  const gray = new Float32Array(size * size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      gray[y * size + x] = row[x]
    }
  }
  return gray
}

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

describe('sharpnessPercent', () => {
  it('gives 0 for a flat image with no detail', () => {
    expect(sharpnessPercent(makeImage(Array(20).fill(100)), 20, 20)).toBe(0)
  })

  it('scores a sharp edge higher than a soft one', () => {
    const sharpRow = [...Array(10).fill(10), ...Array(10).fill(200)]
    const softRow = Array.from({ length: 20 }, (_, x) => 10 + x * 10)

    const sharp = sharpnessPercent(makeImage(sharpRow), 20, 20)
    const soft = sharpnessPercent(makeImage(softRow), 20, 20)

    expect(sharp).toBeGreaterThan(soft)
  })
})