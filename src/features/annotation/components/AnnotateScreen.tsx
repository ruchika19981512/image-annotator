import { useEffect, useReducer, useState } from 'react'
import { Download, MousePointer2, RotateCcw, SquareDashed, type LucideIcon } from 'lucide-react'
import type { AnnotationMode, Rect } from '../../../types/annotation'
import type { CapturedPhoto } from '../../../types/photo'
import {
  annotationReducer,
  createAnnotation,
  initialAnnotationState,
} from '../state/annotationReducer'
import { AnnotationList } from './AnnotationList'
import { AnnotationStage } from './AnnotationStage'
import { buildExport, fileStamp } from '../lib/exportAnnotations'
import { downloadFile } from '../lib/downloadFile'
import { Button } from '../../../components/Button'

const HINTS: Record<AnnotationMode, string> = {
  draw: 'Drag on the photo to draw a box',
  select: 'Tap a box to move or resize it',
}

type AnnotateScreenProps = {
  photo: CapturedPhoto
  onRetake: () => void
}

export function AnnotateScreen({ photo, onRetake }: AnnotateScreenProps) {
  const [state, dispatch] = useReducer(annotationReducer, initialAnnotationState)
  const [mode, setMode] = useState<AnnotationMode>('draw')
  const { items, selectedId } = state

  // Keyboard: Delete/Backspace removes the selected box, Escape deselects
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!selectedId || event.target instanceof HTMLInputElement) return
      if (event.key === 'Delete' || event.key === 'Backspace') {
        dispatch({ type: 'delete', id: selectedId })
      }
      if (event.key === 'Escape') dispatch({ type: 'select', id: null })
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedId])

  function handleAdd(box: Rect) {
    dispatch({ type: 'add', annotation: createAnnotation(box) })
  }

  function handleRetake() {
    if (items.length > 0 && !window.confirm(`Discard ${items.length} annotation(s) and retake?`)) {
      return
    }
    onRetake()
  }

  function handleExport() {
    const now = new Date()
    const stamp = fileStamp(now)
    const extension = photo.blob.type.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg'
    const imageName = `photo-${stamp}.${extension}`

    const data = buildExport(photo, items, imageName, now)
    const json = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })

    downloadFile(photo.blob, imageName)
    downloadFile(json, `annotations-${stamp}.json`)
  }

  return (
    <div className="flex h-full flex-col md:flex-row">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2">          <div role="group" aria-label="Tool" className="flex rounded-xl bg-zinc-900 p-1 ring-1 ring-zinc-800">
          <ModeButton label="Draw" icon={SquareDashed} isActive={mode === 'draw'} onClick={() => setMode('draw')} />
          <ModeButton label="Select" icon={MousePointer2} isActive={mode === 'select'} onClick={() => setMode('select')} />
        </div>
          <p className="text-xs text-zinc-400 sm:text-sm">{HINTS[mode]}</p>        </div>

        <div className="min-h-0 flex-1 bg-black">
          <AnnotationStage
            photo={photo}
            annotations={items}
            selectedId={selectedId}
            mode={mode}
            onAdd={handleAdd}
            onChange={(id, box) => dispatch({ type: 'update', id, box })}
            onSelect={(id) => dispatch({ type: 'select', id })}
          />
        </div>
      </div>

      <aside className="flex max-h-[40%] flex-col border-t border-zinc-800 md:max-h-none md:w-96 md:border-t-0 md:border-l">
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <AnnotationList
            annotations={items}
            selectedId={selectedId}
            onSelect={(id) => dispatch({ type: 'select', id })}
            onRename={(id, label) => dispatch({ type: 'rename', id, label })}
            onDelete={(id) => dispatch({ type: 'delete', id })}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-zinc-800 p-4">
          <Button className="h-12" onClick={handleRetake}>
            <RotateCcw size={18} aria-hidden="true" />
            Retake
          </Button>
          <Button variant="primary" className="h-12" onClick={handleExport} disabled={items.length === 0}>
            <Download size={18} aria-hidden="true" />
            Export
          </Button>
        </div>
      </aside>
    </div>
  )
}

type ModeButtonProps = {
  label: string
  icon: LucideIcon
  isActive: boolean
  onClick: () => void
}

function ModeButton({ label, icon: Icon, isActive, onClick }: ModeButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${isActive ? 'bg-sky-400 text-sky-950' : 'text-zinc-400 hover:text-white'
        }`}
    >
      <Icon size={16} aria-hidden="true" />
      {label}
    </button>
  )
}