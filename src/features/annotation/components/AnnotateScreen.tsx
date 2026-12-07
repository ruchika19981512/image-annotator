import { useEffect, useReducer, useState } from 'react'
import { Download, MousePointer2, Redo2, RotateCcw, SquareDashed, Undo2, type LucideIcon } from 'lucide-react'
import type { AnnotationMode, Rect } from '../../../types/annotation'
import type { CapturedPhoto } from '../../../types/photo'
import { createAnnotation } from '../state/annotationReducer'
import { historyReducer, initialHistoryState } from '../state/historyReducer'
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
  const [history, dispatch] = useReducer(historyReducer, initialHistoryState)
  const [mode, setMode] = useState<AnnotationMode>('draw')
  const { items, selectedId } = history.present
  const canUndo = history.past.length > 0
  const canRedo = history.future.length > 0

  // Keyboard: Ctrl+Z undo, Ctrl+Shift+Z / Ctrl+Y redo, Delete removes the selected box, Escape deselects
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Inside a label input, let the browser handle typing and its own undo
      if (event.target instanceof HTMLInputElement) return

      const withCtrl = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()
      if (withCtrl && key === 'z') {
        event.preventDefault()
        dispatch({ type: event.shiftKey ? 'redo' : 'undo' })
        return
      }
      if (withCtrl && key === 'y') {
        event.preventDefault()
        dispatch({ type: 'redo' })
        return
      }

      if (!selectedId) return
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
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2">
          <div role="group" aria-label="Tool" className="flex rounded-xl bg-zinc-900 p-1 ring-1 ring-zinc-800">
            <ModeButton label="Draw" icon={SquareDashed} isActive={mode === 'draw'} onClick={() => setMode('draw')} />
            <ModeButton label="Select" icon={MousePointer2} isActive={mode === 'select'} onClick={() => setMode('select')} />
          </div>

          <div role="group" aria-label="History" className="flex rounded-xl bg-zinc-900 p-1 ring-1 ring-zinc-800">
            <IconButton label="Undo" icon={Undo2} disabled={!canUndo} onClick={() => dispatch({ type: 'undo' })} />
            <IconButton label="Redo" icon={Redo2} disabled={!canRedo} onClick={() => dispatch({ type: 'redo' })} />
          </div>

          <p className="text-xs text-zinc-400 sm:text-sm">{HINTS[mode]}</p>
        </div>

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
      className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
        isActive ? 'bg-sky-400 text-sky-950' : 'text-zinc-400 hover:text-white'
      }`}
    >
      <Icon size={16} aria-hidden="true" />
      {label}
    </button>
  )
}

type IconButtonProps = {
  label: string
  icon: LucideIcon
  disabled: boolean
  onClick: () => void
}

function IconButton({ label, icon: Icon, disabled, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  )
}