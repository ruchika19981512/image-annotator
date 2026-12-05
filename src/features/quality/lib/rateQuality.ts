import type { QualityCheck, QualityLevel, QualityReport } from '../../../types/quality'
import type { PixelStats } from './pixelStats'
import { BRIGHTNESS, RESOLUTION_MP, SHARPNESS } from './thresholds'

type PhotoInfo = {
  width: number
  height: number
  sizeBytes: number
}

const RANK: Record<QualityLevel, number> = { good: 0, fair: 1, poor: 2 }

export function rateQuality(photo: PhotoInfo, stats: PixelStats): QualityReport {
  const checks = [
    checkResolution(photo.width, photo.height),
    checkBrightness(stats.brightness),
    checkSharpness(stats.sharpness),
  ]

  // One bad check is enough to make a photo hard to annotate, so the worst level wins
  const overall = checks.reduce<QualityLevel>(
    (worst, check) => (RANK[check.level] > RANK[worst] ? check.level : worst),
    'good',
  )

  return { overall, checks, fileSize: formatFileSize(photo.sizeBytes) }
}

export function checkResolution(width: number, height: number): QualityCheck {
  const megapixels = (width * height) / 1_000_000
  const detail = `${megapixels.toFixed(1)} MP (${width} × ${height})`

  if (megapixels >= RESOLUTION_MP.good) {
    return { name: 'resolution', label: 'Resolution', level: 'good', detail, advice: null }
  }
  if (megapixels >= RESOLUTION_MP.fair) {
    return {
      name: 'resolution',
      label: 'Resolution',
      level: 'fair',
      detail,
      advice: 'Usable, but small details may look soft when you zoom in.',
    }
  }
  return {
    name: 'resolution',
    label: 'Resolution',
    level: 'poor',
    detail,
    advice: 'Low resolution — move closer or use a phone’s back camera.',
  }
}

export function checkBrightness(value: number): QualityCheck {
  const reading = `${Math.round(value)}/255`

  if (value < BRIGHTNESS.tooDark) {
    return {
      name: 'brightness',
      label: 'Brightness',
      level: 'poor',
      detail: `Too dark (${reading})`,
      advice: 'Too dark — turn on the flash or add light, then retake.',
    }
  }
  if (value > BRIGHTNESS.tooBright) {
    return {
      name: 'brightness',
      label: 'Brightness',
      level: 'poor',
      detail: `Washed out (${reading})`,
      advice: 'Too bright — avoid pointing at a lamp or window, then retake.',
    }
  }
  if (value < BRIGHTNESS.dim) {
    return {
      name: 'brightness',
      label: 'Brightness',
      level: 'fair',
      detail: `A bit dark (${reading})`,
      advice: 'A bit dark — more light would show more detail.',
    }
  }
  if (value > BRIGHTNESS.bright) {
    return {
      name: 'brightness',
      label: 'Brightness',
      level: 'fair',
      detail: `A bit bright (${reading})`,
      advice: 'A bit bright — some detail may be lost in light areas.',
    }
  }
  return {
    name: 'brightness',
    label: 'Brightness',
    level: 'good',
    detail: `Well lit (${reading})`,
    advice: null,
  }
}

export function checkSharpness(score: number): QualityCheck {
  const reading = `score ${Math.round(score)}`

  if (score < SHARPNESS.fair) {
    return {
      name: 'sharpness',
      label: 'Sharpness',
      level: 'poor',
      detail: `Blurry (${reading})`,
      advice: 'Looks blurry — hold the phone steady and retake.',
    }
  }
  if (score < SHARPNESS.good) {
    return {
      name: 'sharpness',
      label: 'Sharpness',
      level: 'fair',
      detail: `Slightly soft (${reading})`,
      advice: 'Slightly soft — hold steadier or move a little further away.',
    }
  }
  return {
    name: 'sharpness',
    label: 'Sharpness',
    level: 'good',
    detail: `Sharp (${reading})`,
    advice: null,
  }
}

export function formatFileSize(bytes: number): string {
  const kb = bytes / 1024
  if (kb < 1024) return `${Math.round(kb)} KB`
  return `${(kb / 1024).toFixed(1)} MB`
}