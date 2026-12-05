import type { CaptureSource, CapturedPhoto } from '../../../types/photo'

// Full-resolution still where the browser supports it, the current video frame otherwise
export async function capturePhoto(
  track: MediaStreamTrack,
  video: HTMLVideoElement,
): Promise<CapturedPhoto> {
  if ('ImageCapture' in window) {
    try {
      const blob = await new ImageCapture(track).takePhoto()
      return await toCapturedPhoto(blob, 'image-capture')
     } catch (err) {
      // Some cameras reject takePhoto even when the API exists; use the video frame instead
      console.warn('takePhoto failed, using the video frame instead', err)
    }
  }

  const blob = await grabVideoFrame(video)
  return toCapturedPhoto(blob, 'canvas')
}

// Fallback when there's no camera or camera access is blocked
export async function photoFromFile(file: File): Promise<CapturedPhoto> {
  if (!file.type.startsWith('image/')) throw new Error('Not an image file')
  return toCapturedPhoto(file, 'upload')
}

async function grabVideoFrame(video: HTMLVideoElement): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is not available')

  context.drawImage(video, 0, 0)

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not create the image'))),
      'image/jpeg',
      0.92,
    )
  })
}

async function toCapturedPhoto(blob: Blob, source: CaptureSource): Promise<CapturedPhoto> {
  // Decoding gives the real pixel size, with phone rotation applied
  const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' })
  const photo = {
    blob,
    url: URL.createObjectURL(blob),
    width: bitmap.width,
    height: bitmap.height,
    source,
  }
  bitmap.close()
  return photo
}