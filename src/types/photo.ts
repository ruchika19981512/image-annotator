export type CaptureSource = 'image-capture' | 'canvas' | 'upload'

export type CapturedPhoto = {
  blob: Blob
  url: string
  width: number
  height: number
  source: CaptureSource
}