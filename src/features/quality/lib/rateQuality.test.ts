import { describe, expect, it } from 'vitest'
import {
  checkBrightness,
  checkResolution,
  checkSharpness,
  formatFileSize,
  rateQuality,
} from './rateQuality'

describe('checkResolution', () => {
  it.each([
    [1280, 720, 'poor'], // 0.9 MP laptop webcam
    [1600, 1250, 'fair'], // exactly 2 MP, the fair line
    [1920, 1080, 'fair'], // 2.1 MP
    [4000, 3000, 'good'], // 12 MP phone photo
  ])('%i × %i is %s', (width, height, level) => {
    expect(checkResolution(width, height).level).toBe(level)
  })
})

describe('checkBrightness', () => {
  it.each([
    [30, 'poor'],
    [65, 'fair'],
    [120, 'good'],
    [200, 'fair'],
    [240, 'poor'],
  ])('brightness %i is %s', (value, level) => {
    expect(checkBrightness(value).level).toBe(level)
  })

  it('suggests the flash when the photo is too dark', () => {
    expect(checkBrightness(30).advice).toContain('flash')
  })
})

describe('checkSharpness', () => {
  it.each([
    [30, 'poor'],
    [50, 'fair'],
    [80, 'good'],
  ])('sharpness %i%% is %s', (score, level) => {
    expect(checkSharpness(score).level).toBe(level)
  })
})

describe('rateQuality', () => {
  it('uses the worst check as the overall verdict', () => {
    const report = rateQuality(
      { width: 4000, height: 3000, sizeBytes: 3_000_000 },
      { brightness: 120, sharpness: 20 },
    )

    expect(report.overall).toBe('poor')
    expect(report.checks).toHaveLength(3)
  })

  it('is good only when every check is good', () => {
    const report = rateQuality(
      { width: 4000, height: 3000, sizeBytes: 3_000_000 },
      { brightness: 120, sharpness: 300 },
    )

    expect(report.overall).toBe('good')
    expect(report.checks.every((check) => check.advice === null)).toBe(true)
  })
})

describe('formatFileSize', () => {
  it('shows KB under 1 MB and MB above', () => {
    expect(formatFileSize(500 * 1024)).toBe('500 KB')
    expect(formatFileSize(2.5 * 1024 * 1024)).toBe('2.5 MB')
  })
})