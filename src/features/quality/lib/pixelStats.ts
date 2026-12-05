import { ANALYSIS_WIDTH } from './thresholds'

export type PixelStats = {
  brightness: number
  sharpness: number
}

// Draws a small copy of the photo and measures it; the full photo would be too slow on phones
export async function measurePixels(blob: Blob): Promise<PixelStats> {
  const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' })
  const scale = Math.min(1, ANALYSIS_WIDTH / bitmap.width)
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is not available')

  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const { data } = context.getImageData(0, 0, width, height)
  const gray = toGray(data)

  return {
    brightness: average(gray),
    sharpness: laplacianVariance(gray, width, height),
  }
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
export function laplacianVariance(gray: Float32Array, width: number, height: number): number {
  const edges: number[] = []
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      edges.push(gray[i - width] + gray[i + width] + gray[i - 1] + gray[i + 1] - 4 * gray[i])
    }
  }
  if (edges.length === 0) return 0

  const mean = edges.reduce((sum, value) => sum + value, 0) / edges.length
  return edges.reduce((sum, value) => sum + (value - mean) ** 2, 0) / edges.length
}