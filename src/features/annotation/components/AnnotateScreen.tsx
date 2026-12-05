import { useEffect, useReducer, useState } from 'react'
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
        <div className="flex h-dvh flex-col bg-slate-900 md:flex-row">
            <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex items-center gap-2 p-3">
                    <ModeButton label="Draw" isActive={mode === 'draw'} onClick={() => setMode('draw')} />
                    <ModeButton label="Select" isActive={mode === 'select'} onClick={() => setMode('select')} />
                    <button
                        type="button"
                        onClick={handleRetake}
                        className="ml-auto rounded-lg bg-white/10 px-3 py-2 text-sm text-white sm:px-4"
                    >
                        Retake
                    </button>
                </div>

                <div className="min-h-0 flex-1">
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

            <aside className="max-h-[40%] overflow-y-auto bg-white md:max-h-none md:w-80">
                <div className="flex justify-end border-b border-slate-200 p-3">
                    <button
                        type="button"
                        onClick={handleExport}
                        disabled={items.length === 0}
                        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
                    >
                        Export
                    </button>
                </div>

                <AnnotationList
                    annotations={items}
                    selectedId={selectedId}
                    onSelect={(id) => dispatch({ type: 'select', id })}
                    onRename={(id, label) => dispatch({ type: 'rename', id, label })}
                    onDelete={(id) => dispatch({ type: 'delete', id })}
                />
            </aside>
        </div>
    )
}

type ModeButtonProps = {
    label: string
    isActive: boolean
    onClick: () => void
}

function ModeButton({ label, isActive, onClick }: ModeButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={isActive}
            className={`rounded-lg px-3 py-2 text-sm font-medium sm:px-4 ${isActive ? 'bg-white text-slate-900' : 'bg-white/10 text-white'
                }`}
        >
            {label}
        </button>
    )
}