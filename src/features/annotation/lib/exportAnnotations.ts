import type { Annotation, Rect } from '../../../types/annotation'

type PhotoSize = {
  width: number
  height: number
}

export type AnnotationExport = {
  image: { fileName: string; width: number; height: number }
  exportedAt: string
  annotations: {
    id: string
    label: string
    box: Rect
    pixels: Rect
  }[]
}

// Fractions are our source of truth; pixel values are added for tools that expect them
export function buildExport(
  photo: PhotoSize,
  annotations: Annotation[],
  fileName: string,
  exportedAt: Date,
): AnnotationExport {
  return {
    image: { fileName, width: photo.width, height: photo.height },
    exportedAt: exportedAt.toISOString(),
    annotations: annotations.map(({ id, label, x, y, width, height }) => ({
      id,
      label,
      box: { x, y, width, height },
      pixels: {
        x: Math.round(x * photo.width),
        y: Math.round(y * photo.height),
        width: Math.round(width * photo.width),
        height: Math.round(height * photo.height),
      },
    })),
  }
}

// e.g. 2026-12-05T11-37-00 — colons aren't allowed in Windows file names
export function fileStamp(date: Date): string {
  return date.toISOString().slice(0, 19).replace(/:/g, '-')
}