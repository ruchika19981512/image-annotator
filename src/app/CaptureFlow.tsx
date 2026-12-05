import { useState } from 'react'
import type { CapturedPhoto } from '../types/photo'
import { CameraScreen } from '../features/camera/components/CameraScreen'
import { ReviewScreen } from '../features/camera/components/ReviewScreen'
import { AnnotateScreen } from '../features/annotation/components/AnnotateScreen'

export function CaptureFlow() {
  const [photo, setPhoto] = useState<CapturedPhoto | null>(null)
  const [isAnnotating, setIsAnnotating] = useState(false)
  const [hasCaptured, setHasCaptured] = useState(false)

  function handleCapture(newPhoto: CapturedPhoto) {
    setPhoto(newPhoto)
    setHasCaptured(newPhoto.source !== 'upload')
  }

  function handleRetake() {
    if (photo) URL.revokeObjectURL(photo.url)
    setPhoto(null)
    setIsAnnotating(false)
  }

  if (photo && isAnnotating) {
    return <AnnotateScreen photo={photo} onRetake={handleRetake} />
  }

  if (photo) {
    return (
      <ReviewScreen photo={photo} onRetake={handleRetake} onAccept={() => setIsAnnotating(true)} />
    )
  }

  return <CameraScreen onCapture={handleCapture} autoStart={hasCaptured} />
}