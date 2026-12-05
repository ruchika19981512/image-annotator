import { SquareDashed, Trash2 } from 'lucide-react'
import type { Annotation } from '../../../types/annotation'

type AnnotationListProps = {
  annotations: Annotation[]
  selectedId: string | null
  onSelect: (id: string) => void
  onRename: (id: string, label: string) => void
  onDelete: (id: string) => void
}

export function AnnotationList({
  annotations,
  selectedId,
  onSelect,
  onRename,
  onDelete,
}: AnnotationListProps) {
  if (annotations.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-zinc-700 px-4 py-8 text-center">
        <SquareDashed size={28} className="text-zinc-500" aria-hidden="true" />
        <p className="mt-3 font-medium">No boxes yet</p>
        <p className="mt-1 text-sm text-zinc-400">Drag on the photo to draw your first box, then give it a label.</p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        Annotations
        <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">{annotations.length}</span>
      </h2>

      <ul className="space-y-2">
        {annotations.map((annotation, index) => {
          const number = index + 1
          const isSelected = annotation.id === selectedId

          return (
            <li
              key={annotation.id}
              className={`flex items-center gap-2 rounded-xl border p-2 transition-colors ${
                isSelected ? 'border-sky-400/60 bg-sky-400/10' : 'border-zinc-800 bg-zinc-900'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(annotation.id)}
                aria-label={`Select box ${number}`}
                className={`h-8 w-8 shrink-0 cursor-pointer rounded-lg text-sm font-semibold ${
                  isSelected ? 'bg-sky-400 text-sky-950' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                {number}
              </button>

              <input
                value={annotation.label}
                onChange={(event) => onRename(annotation.id, event.target.value)}
                onFocus={() => onSelect(annotation.id)}
                placeholder="Add a label"
                aria-label={`Label for box ${number}`}
                className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-base text-zinc-100 placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none md:text-sm"
              />

              <button
                type="button"
                onClick={() => onDelete(annotation.id)}
                aria-label={`Delete box ${number}`}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-red-500/15 hover:text-red-300"
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}