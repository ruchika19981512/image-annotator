import { ArrowRight, RotateCcw } from 'lucide-react'
import type { CapturedPhoto } from '../../../types/photo'
import { Button } from '../../../components/Button'
import { QualityPanel } from '../../quality/components/QualityPanel'

type ReviewScreenProps = {
  photo: CapturedPhoto
  onRetake: () => void
  onAccept: () => void
}

export function ReviewScreen({ photo, onRetake, onAccept }: ReviewScreenProps) {
  return (
    <div className="flex h-full flex-col md:flex-row">
      <div className="min-h-0 flex-1 bg-black p-2 md:p-4">
        <img src={photo.url} alt="Your photo" className="h-full w-full object-contain" />
      </div>

      <aside className="flex max-h-[50%] flex-col border-t border-zinc-800 md:max-h-none md:w-96 md:border-t-0 md:border-l">
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <QualityPanel photo={photo} />
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-zinc-800 p-4">
          <Button className="h-12" onClick={onRetake}>
            <RotateCcw size={18} aria-hidden="true" />
            Retake
          </Button>
          <Button variant="primary" className="h-12" onClick={onAccept}>
            Use photo
            <ArrowRight size={18} aria-hidden="true" />
          </Button>
        </div>
      </aside>
    </div>
  )
}