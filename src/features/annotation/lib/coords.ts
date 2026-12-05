import type { Rect } from '../../../types/annotation'

// Where the photo actually sits on screen after "contain" fitting
export type ImageView = {
  offsetX: number
  offsetY: number
  width: number
  height: number
}

// Same idea as CSS object-contain: as big as possible without cropping, centred
export function fitImage(
  boxWidth: number,
  boxHeight: number,
  imageWidth: number,
  imageHeight: number,
): ImageView {
  const scale = Math.min(boxWidth / imageWidth, boxHeight / imageHeight)
  const width = imageWidth * scale
  const height = imageHeight * scale
  return {
    offsetX: (boxWidth - width) / 2,
    offsetY: (boxHeight - height) / 2,
    width,
    height,
  }
}

// Stored fractions (0–1) → screen pixels
export function toScreen(box: Rect, view: ImageView): Rect {
  return {
    x: view.offsetX + box.x * view.width,
    y: view.offsetY + box.y * view.height,
    width: box.width * view.width,
    height: box.height * view.height,
  }
}

// Screen pixels → fractions (0–1), kept inside the photo
export function toFraction(rect: Rect, view: ImageView): Rect {
  const { x, y, width, height } = normalizeRect(rect)

  const left = clamp01((x - view.offsetX) / view.width)
  const top = clamp01((y - view.offsetY) / view.height)
  const right = clamp01((x + width - view.offsetX) / view.width)
  const bottom = clamp01((y + height - view.offsetY) / view.height)

  return { x: left, y: top, width: right - left, height: bottom - top }
}

// Dragging up or left gives a negative width/height; flip it so x, y is always the top-left corner
export function normalizeRect(rect: Rect): Rect {
  return {
    x: Math.min(rect.x, rect.x + rect.width),
    y: Math.min(rect.y, rect.y + rect.height),
    width: Math.abs(rect.width),
    height: Math.abs(rect.height),
  }
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}