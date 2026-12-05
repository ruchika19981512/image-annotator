import type { CapturedPhoto } from '../../../types/photo'
import { QualityPanel } from '../../quality/components/QualityPanel'

type ReviewScreenProps = {
  photo: CapturedPhoto
  onRetake: () => void
  onAccept: () => void
}

export function ReviewScreen({ photo, onRetake, onAccept }: ReviewScreenProps) {  return (
    <div className="flex h-dvh flex-col bg-black">
      <img src={photo.url} alt="Your captured photo" className="min-h-0 w-full flex-1 object-contain" />

      <div className="max-h-[45%] overflow-y-auto bg-white">
        <QualityPanel photo={photo} />
      </div>

            <div className="flex justify-end gap-3 bg-slate-900 p-4">
        <button
          type="button"
          onClick={onRetake}
          className="rounded-lg bg-white/10 px-4 py-2 font-medium text-white"
        >
          Retake
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="rounded-lg bg-white px-4 py-2 font-medium text-slate-900"
        >
          Use photo
        </button>
    </div>
    </div>
  )
}