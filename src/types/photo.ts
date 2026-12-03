export type CaptureSource = 'image-capture' | 'canvas'

export type CapturedPhoto = {
  blob: Blob
  url: string
  width: number
  height: number
  source: CaptureSource
}