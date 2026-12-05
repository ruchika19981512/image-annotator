import { describe, expect, it } from 'vitest'
import { average, laplacianVariance, toGray } from './pixelStats'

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

describe('laplacianVariance', () => {
  it('gives 0 for a flat image with no edges', () => {
    expect(laplacianVariance(makeImage([100, 100, 100, 100, 100]), 5, 5)).toBe(0)
  })

  it('scores a sharp edge higher than a soft one', () => {
    const sharp = laplacianVariance(makeImage([10, 10, 10, 200, 200]), 5, 5)
    const soft = laplacianVariance(makeImage([10, 57, 105, 152, 200]), 5, 5)

    expect(sharp).toBeGreaterThan(soft)
  })
})