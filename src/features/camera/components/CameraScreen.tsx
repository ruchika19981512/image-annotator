import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Camera, ImageUp, Lock, SwitchCamera, Zap, ZapOff } from 'lucide-react'
import type { CapturedPhoto } from '../../../types/photo'
import { useCamera } from '../hooks/useCamera'
import { useTorch } from '../hooks/useTorch'
import { capturePhoto, photoFromFile } from '../lib/capturePhoto'
import { CameraView } from './CameraView'
import { Button } from '../../../components/Button'
import { buttonClass } from '../../../components/buttonClass'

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
    const message = captureError ?? torch.error

    return (
      <div className="flex h-full flex-col bg-black">
        <div className="relative min-h-0 flex-1">
          <CameraView stream={stream} videoRef={videoRef} mirrored={facingMode === 'user'} />

          {message && (
            <p
              role="alert"
              className="absolute inset-x-4 top-4 rounded-xl bg-red-950/90 px-4 py-3 text-sm text-red-200"
            >
              {message}
            </p>
          )}
        </div>

        <div className="flex flex-col items-center gap-4 px-4 pt-3 pb-6">
          <p className="text-sm text-zinc-400">
            {isCapturing ? 'Capturing…' : 'Point at what you want to mark, then tap the button'}
          </p>

          <div className="grid w-full max-w-sm grid-cols-3 items-center">
            <div className="justify-self-start">
              {torch.isSupported && (
                <button
                  type="button"
                  onClick={() => void torch.toggle()}
                  disabled={torch.isBusy}
                  aria-pressed={torch.isOn}
                  aria-label="Flash"
                  className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-colors disabled:opacity-40 ${
                    torch.isOn ? 'bg-amber-300 text-zinc-950' : 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700'
                  }`}
                >
                  {torch.isOn ? <Zap size={20} aria-hidden="true" /> : <ZapOff size={20} aria-hidden="true" />}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleCapture()}
              disabled={isCapturing}
              aria-label="Take photo"
              className="flex h-18 w-18 cursor-pointer items-center justify-center justify-self-center rounded-full border-4 border-white transition active:scale-95 disabled:opacity-50"
            >
              <span className="h-14 w-14 rounded-full bg-white" />
            </button>

            <button
              type="button"
              onClick={switchCamera}
              aria-label="Switch camera"
              className="flex h-12 w-12 cursor-pointer items-center justify-center justify-self-end rounded-full bg-zinc-800 text-zinc-100 transition-colors hover:bg-zinc-700"
            >
              <SwitchCamera size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  let buttonLabel = 'Open camera'
  if (status === 'starting') buttonLabel = 'Starting camera…'
  if (status === 'error') buttonLabel = 'Try again'

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto p-6">
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 text-sky-400 ring-1 ring-zinc-800">
          <Camera size={28} aria-hidden="true" />
        </div>

        <h1 className="text-2xl font-semibold">Take a photo to annotate</h1>
        <p className="mt-2 text-zinc-400">
          Capture a photo, check its quality, then mark areas on it with labelled boxes.
        </p>

        {status === 'error' && error && (
          <p
            role="alert"
            className="mt-5 w-full rounded-xl border border-red-900 bg-red-950/60 px-4 py-3 text-left text-sm text-red-200"
          >
            {error.message}
          </p>
        )}

        <div className="mt-6 flex w-full flex-col gap-3">
          <Button
            variant="primary"
            className="h-12 w-full"
            onClick={() => void start(facingMode)}
            disabled={status === 'starting'}
          >
            <Camera size={18} aria-hidden="true" />
            {buttonLabel}
          </Button>

          <label className={`${buttonClass('secondary')} h-12 w-full focus-within:outline-2 focus-within:outline-sky-400`}>
            <ImageUp size={18} aria-hidden="true" />
            Upload a photo
            <input
              type="file"
              accept="image/*"
              onChange={(event) => void handleUpload(event)}
              className="sr-only"
            />
          </label>
        </div>

        {uploadError && (
          <p role="alert" className="mt-3 text-sm text-red-300">
            {uploadError}
          </p>
        )}

        <p className="mt-6 flex items-center gap-1.5 text-xs text-zinc-500">
          <Lock size={12} aria-hidden="true" />
          Everything stays on your device.
        </p>
      </div>
    </div>
  )
}