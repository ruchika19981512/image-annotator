import { useState } from 'react'
import type { CapturedPhoto } from '../types/photo'
import { CameraScreen } from '../features/camera/components/CameraScreen'
import { ReviewScreen } from '../features/camera/components/ReviewScreen'

export function CaptureFlow() {
  const [photo, setPhoto] = useState<CapturedPhoto | null>(null)
  const [hasCaptured, setHasCaptured] = useState(false)

  function handleCapture(newPhoto: CapturedPhoto) {
    setPhoto(newPhoto)
    setHasCaptured(true)
  }

  function handleRetake() {
    if (photo) URL.revokeObjectURL(photo.url)
    setPhoto(null)
  }

  if (photo) {
    return <ReviewScreen photo={photo} onRetake={handleRetake} />
  }

  return <CameraScreen onCapture={handleCapture} autoStart={hasCaptured} />
}