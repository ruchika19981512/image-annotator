import { ANALYSIS_WIDTH } from './thresholds'

export type PixelStats = {
  brightness: number
  sharpness: number
}

// Draws a small copy of the photo and measures it; the full photo would be too slow on phones

export async function measurePixels(blob: Blob): Promise<PixelStats> {
  const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' })
  try {
    // Brightness is about the whole photo, so a shrunk copy is enough
    const scale = Math.min(1, ANALYSIS_WIDTH / bitmap.width)
    const smallWidth = Math.round(bitmap.width * scale)
    const smallHeight = Math.round(bitmap.height * scale)
    const whole = readGray(bitmap, 0, 0, bitmap.width, bitmap.height, smallWidth, smallHeight)

    // Shrinking hides blur, so judge sharpness on a full-size piece from the centre
    const size = Math.min(ANALYSIS_WIDTH, bitmap.width, bitmap.height)
    const left = Math.round((bitmap.width - size) / 2)
    const top = Math.round((bitmap.height - size) / 2)
    const centre = readGray(bitmap, left, top, size, size, size, size)

    return {
      brightness: average(whole),
      sharpness: sharpnessPercent(centre, size, size),
    }
  } finally {
    bitmap.close()
  }
}

// Copies part of the photo (sx, sy, sw, sh) onto a canvas of the given size and returns its grey values
function readGray(
  bitmap: ImageBitmap,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  width: number,
  height: number,
): Float32Array {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is not available')

  context.drawImage(bitmap, sx, sy, sw, sh, 0, 0, width, height)
  return toGray(context.getImageData(0, 0, width, height).data)
}


// One brightness value (0–255) per pixel, weighted the way eyes see colour
export function toGray(data: Uint8ClampedArray): Float32Array {
  const gray = new Float32Array(data.length / 4)
  for (let i = 0; i < gray.length; i++) {
    const p = i * 4
    gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]
  }
  return gray
}

export function average(values: Float32Array): number {
  if (values.length === 0) return 0
  let sum = 0
  for (const value of values) sum += value
  return sum / values.length
}

// How strong the edges are: compare each pixel with its 4 neighbours, then measure the spread
// Re-blur test: blur the photo a little more and see how much edge detail disappears.
// A sharp photo loses a lot; an already blurry one barely changes.
// Returns 0 (very blurry) to 100 (very sharp), so busy and plain scenes are judged the same way.
export function sharpnessPercent(gray: Float32Array, width: number, height: number): number {
  const scores = [
    detailLost(gray, width, height, 1),
    detailLost(gray, width, height, width),
  ].filter((score): score is number => score !== null)

  // No edges in any direction: nothing to judge
  if (scores.length === 0) return 0

  // Motion blur usually smears one way, so the blurrier direction decides
  return Math.round(Math.min(...scores) * 100)
}

// step 1 compares left/right neighbours, step = width compares up/down neighbours
function detailLost(gray: Float32Array, width: number, height: number, step: number): number | null {
  const radius = 4
  let original = 0
  let lost = 0

  for (let y = radius + 1; y < height - radius; y++) {
    for (let x = radius + 1; x < width - radius; x++) {
      const i = y * width + x
      const diff = Math.abs(gray[i] - gray[i - step])
      const blurredDiff = Math.abs(
        boxMean(gray, i, step, radius) - boxMean(gray, i - step, step, radius),
      )
      original += diff
      lost += Math.max(0, diff - blurredDiff)
    }
  }
 // No edges in this direction means it tells us nothing about blur
  return original === 0 ? null : lost / original
}

// Average of the pixel and its neighbours in one direction: a simple blur
function boxMean(gray: Float32Array, center: number, step: number, radius: number): number {
  let sum = 0
  for (let k = -radius; k <= radius; k++) sum += gray[center + k * step]
  return sum / (radius * 2 + 1)
}