import { useRef } from 'react'
import { useCamera } from '../hooks/useCamera'
import { CameraView } from './CameraView'

export function CameraScreen() {
  const { stream, status, error, facingMode, start, switchCamera } = useCamera()
  const videoRef = useRef<HTMLVideoElement>(null)

  if (status === 'ready' && stream) {
    return (
      <div className="relative h-dvh w-full bg-black">
        <CameraView stream={stream} videoRef={videoRef} mirrored={facingMode === 'user'} />

        <button
          type="button"
          onClick={switchCamera}
          className="absolute top-4 right-4 rounded-full bg-black/60 px-4 py-2 text-sm text-white"
        >
          Switch camera
        </button>
      </div>
    )
  }

  let buttonLabel = 'Start camera'
  if (status === 'starting') buttonLabel = 'Starting camera…'
  if (status === 'error') buttonLabel = 'Try again'

  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">Image Annotator</h1>

      {status === 'error' && error ? (
        <p role="alert" className="max-w-sm text-red-700">
          {error.message}
        </p>
      ) : (
        <p className="max-w-sm text-slate-600">
          We use your camera to take a photo you can annotate. Nothing is uploaded.
        </p>
      )}

      <button
        type="button"
        onClick={() => void start(facingMode)}
        disabled={status === 'starting'}
        className="rounded-lg bg-slate-900 px-5 py-3 font-medium text-white disabled:opacity-60"
      >
        {buttonLabel}
      </button>
    </div>
  )
}