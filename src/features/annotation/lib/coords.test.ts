import { describe, expect, it } from 'vitest'
import type { Rect } from '../../../types/annotation'
import { fitImage, normalizeRect, toFraction, toScreen } from './coords'

function expectRectClose(actual: Rect, expected: Rect) {
  expect(actual.x).toBeCloseTo(expected.x)
  expect(actual.y).toBeCloseTo(expected.y)
  expect(actual.width).toBeCloseTo(expected.width)
  expect(actual.height).toBeCloseTo(expected.height)
}

describe('fitImage', () => {
  it('fits a wide photo into a tall box with bars above and below', () => {
    const view = fitImage(400, 800, 4000, 3000)

    expect(view).toEqual({ offsetX: 0, offsetY: 250, width: 400, height: 300 })
  })
})

describe('toScreen and toFraction', () => {
  const box = { x: 0.25, y: 0.5, width: 0.2, height: 0.1 }

  it('places a box on the same spot of the photo on a phone and a laptop', () => {
    const phone = fitImage(400, 800, 4000, 3000)
    const laptop = fitImage(1200, 700, 4000, 3000)

    const onPhone = toScreen(box, phone)
    const onLaptop = toScreen(box, laptop)

    // Different pixels, same position relative to the photo
    expectRectClose(toFraction(onPhone, phone), box)
    expectRectClose(toFraction(onLaptop, laptop), box)
    expect(onPhone.x).not.toBeCloseTo(onLaptop.x)
  })

  it('includes the empty bar offset', () => {
    const phone = fitImage(400, 800, 4000, 3000)

    // y = 250 (bar) + 0.5 × 300 (photo height) = 400
    expect(toScreen(box, phone).y).toBeCloseTo(400)
  })

  it('keeps a box dragged past the edge inside the photo', () => {
    const view = fitImage(400, 800, 4000, 3000)

    const result = toFraction({ x: 300, y: 300, width: 200, height: 50 }, view)

    expect(result.x).toBeCloseTo(0.75)
    expect(result.x + result.width).toBeCloseTo(1)
  })
})

describe('normalizeRect', () => {
  it('turns a drag up and to the left into a normal box', () => {
    expect(normalizeRect({ x: 200, y: 150, width: -80, height: -50 })).toEqual({
      x: 120,
      y: 100,
      width: 80,
      height: 50,
    })
  })
})