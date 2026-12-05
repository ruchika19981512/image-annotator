import type { CapturedPhoto } from '../../../types/photo'

type ReviewScreenProps = {
  photo: CapturedPhoto
  onRetake: () => void
}

export function ReviewScreen({ photo, onRetake }: ReviewScreenProps) {
  const megapixels = ((photo.width * photo.height) / 1_000_000).toFixed(1)
  const method = photo.source === 'image-capture' ? 'Full photo' : 'Video frame'

  return (
    <div className="flex h-dvh flex-col bg-black">
      <img src={photo.url} alt="Your captured photo" className="min-h-0 w-full flex-1 object-contain" />

      <div className="flex items-center justify-between gap-4 bg-slate-900 p-4 text-white">
        <p className="text-sm">
          {photo.width} × {photo.height} px · {megapixels} MP · {method}
        </p>
        <button
          type="button"
          onClick={onRetake}
          className="rounded-lg bg-white px-4 py-2 font-medium text-slate-900"
        >
          Retake
        </button>
      </div>
    </div>
  )
}