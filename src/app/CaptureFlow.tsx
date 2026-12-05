import { useState } from 'react'
import type { CapturedPhoto } from '../types/photo'
import type { Step } from '../types/flow'
import { CameraScreen } from '../features/camera/components/CameraScreen'
import { ReviewScreen } from '../features/camera/components/ReviewScreen'
import { AnnotateScreen } from '../features/annotation/components/AnnotateScreen'
import { StepIndicator } from '../components/StepIndicator'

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

  const step: Step = !photo ? 'capture' : isAnnotating ? 'annotate' : 'review'

  let screen
  if (photo && isAnnotating) {
    screen = <AnnotateScreen photo={photo} onRetake={handleRetake} />
  } else if (photo) {
    screen = <ReviewScreen photo={photo} onRetake={handleRetake} onAccept={() => setIsAnnotating(true)} />
  } else {
    screen = <CameraScreen onCapture={handleCapture} autoStart={hasCaptured} />
  }

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3">
        <span className="hidden font-semibold md:block">Image Annotator</span>
        <StepIndicator current={step} />
      </header>

      <main className="min-h-0 flex-1">{screen}</main>
    </div>
  )
}