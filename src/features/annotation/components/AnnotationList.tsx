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
      <p className="p-4 text-sm text-slate-500">
        No annotations yet. Choose Draw and drag on the photo to add a box.
      </p>
    )
  }

  return (
    <div className="p-4">
      <h2 className="mb-2 text-sm font-semibold text-slate-900">
        Annotations ({annotations.length})
      </h2>

      <ul className="space-y-2">
        {annotations.map((annotation, index) => {
          const number = index + 1
          const isSelected = annotation.id === selectedId

          return (
            <li
              key={annotation.id}
              className={`flex items-center gap-2 rounded-lg border p-2 ${
                isSelected ? 'border-blue-500 bg-blue-50' : 'border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(annotation.id)}
                aria-label={`Select box ${number}`}
                className="h-8 w-8 shrink-0 rounded-full bg-slate-100 text-sm font-medium text-slate-700"
              >
                {number}
              </button>

              <input
                value={annotation.label}
                onChange={(event) => onRename(annotation.id, event.target.value)}
                onFocus={() => onSelect(annotation.id)}
                placeholder="Add a label"
                aria-label={`Label for box ${number}`}
                className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1 text-base md:text-sm"
              />

              <button
                type="button"
                onClick={() => onDelete(annotation.id)}
                aria-label={`Delete box ${number}`}
                className="shrink-0 rounded px-2 py-1 text-sm font-medium text-red-700 hover:bg-red-50"
              >
                Delete
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}