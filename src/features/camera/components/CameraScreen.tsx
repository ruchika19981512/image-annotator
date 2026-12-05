import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import type { CapturedPhoto } from '../../../types/photo'
import { useCamera } from '../hooks/useCamera'
import { useTorch } from '../hooks/useTorch'
import { capturePhoto, photoFromFile } from '../lib/capturePhoto'
import { CameraView } from './CameraView'


type CameraScreenProps = {
  onCapture: (photo: CapturedPhoto) => void
  autoStart: boolean
}

export function CameraScreen({ onCapture, autoStart }: CameraScreenProps) {
  const { stream, status, error, facingMode, start, switchCamera } = useCamera()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [captureError, setCaptureError] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const track = stream?.getVideoTracks()[0] ?? null
  const torch = useTorch(track)

  // Coming back from Retake: permission is already given, so start straight away
  useEffect(() => {
    if (autoStart) void start('environment')
  }, [autoStart, start])

  async function handleCapture() {
    const video = videoRef.current
    if (!video || !track) return

    setIsCapturing(true)
    setCaptureError(null)
    try {
      const photo = await capturePhoto(track, video)
      onCapture(photo)
    } catch (err) {
      console.error('Photo capture failed', err)
      setCaptureError('Could not take the photo. Please try again.')
      setIsCapturing(false)
    }
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Clear the input so choosing the same file again still triggers a change
    event.target.value = ''
    if (!file) return

    setUploadError(null)
    try {
      onCapture(await photoFromFile(file))
    } catch (err) {
      console.error('Photo upload failed', err)
      setUploadError("Couldn't open that file. Please choose a JPG or PNG photo.")
    }
  }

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

        {(captureError || torch.error) && (
          <p
            role="alert"
            className="absolute top-4 left-4 max-w-[60%] rounded-lg bg-red-600 px-3 py-2 text-sm text-white"
          >
            {captureError ?? torch.error}
          </p>
        )}

        <div className="absolute inset-x-0 bottom-0 grid grid-cols-3 items-center px-6 pb-8">
          <div className="justify-self-start">
            {torch.isSupported && (
              <button
                type="button"
                onClick={() => void torch.toggle()}
                disabled={torch.isBusy}
                aria-pressed={torch.isOn}
                className={`rounded-full px-4 py-2 text-sm font-medium disabled:opacity-50 ${torch.isOn ? 'bg-yellow-300 text-slate-900' : 'bg-black/60 text-white'
                  }`}
              >
                {torch.isOn ? 'Flash on' : 'Flash off'}
              </button>
            )}
          </div>

          <div className="flex flex-col items-center gap-2">
            {isCapturing && <p className="text-sm text-white">Capturing…</p>}
            <button
              type="button"
              onClick={() => void handleCapture()}
              disabled={isCapturing}
              aria-label="Take photo"
              className="h-18 w-18 rounded-full border-4 border-white bg-white/30 active:bg-white/60 disabled:opacity-50"
            />
          </div>

          <div />
        </div>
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

      <label className="cursor-pointer text-sm font-medium text-slate-700 underline underline-offset-4 focus-within:outline-2 focus-within:outline-slate-900">
        Or upload a photo
        <input
          type="file"
          accept="image/*"
          onChange={(event) => void handleUpload(event)}
          className="sr-only"
        />
      </label>

      {uploadError && (
        <p role="alert" className="max-w-sm text-sm text-red-700">
          {uploadError}
        </p>
      )}
    </div>
  )
}