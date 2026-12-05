import { useState } from 'react'
import { Image as KonvaImage, Layer, Rect as KonvaRect, Stage } from 'react-konva'
import type { KonvaEventObject } from 'konva/lib/Node'
import type { Annotation, AnnotationMode, Rect } from '../../../types/annotation'
import type { CapturedPhoto } from '../../../types/photo'
import { useElementSize } from '../hooks/useElementSize'
import { useImageElement } from '../hooks/useImageElement'
import { fitImage, normalizeRect, toFraction } from '../lib/coords'
import { AnnotationBox } from './AnnotationBox'
const PADDING = 16

type AnnotationStageProps = {
  photo: CapturedPhoto
  annotations: Annotation[]
  selectedId: string | null
  mode: AnnotationMode
  onAdd: (box: Rect) => void
  onChange: (id: string, box: Rect) => void
  onSelect: (id: string | null) => void
}

export function AnnotationStage({
  photo,
  annotations,
  selectedId,
  mode,
  onAdd,
  onChange,
  onSelect,
}: AnnotationStageProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>()
  const image = useImageElement(photo.url)
  const [draft, setDraft] = useState<Rect | null>(null)

  const fitted =
    width > 0 && height > 0
      ? fitImage(width - PADDING * 2, height - PADDING * 2, photo.width, photo.height)
      : null
  const view = fitted && { ...fitted, offsetX: fitted.offsetX + PADDING, offsetY: fitted.offsetY + PADDING }

  function handlePointerDown(event: KonvaEventObject<PointerEvent>) {
    const target = event.target
    if (mode === 'select') {
      // Tapping the photo or the empty bars (not a box or a handle) clears the selection
      if (target === target.getStage() || target.name() === 'photo') onSelect(null)
      return
    }
    const point = target.getStage()?.getPointerPosition()
    if (point) setDraft({ x: point.x, y: point.y, width: 0, height: 0 })
  }

  function handlePointerMove(event: KonvaEventObject<PointerEvent>) {
    if (!draft) return
    const point = event.target.getStage()?.getPointerPosition()
    if (point) setDraft({ ...draft, width: point.x - draft.x, height: point.y - draft.y })
  }

  function handlePointerUp() {
    if (draft && view) onAdd(toFraction(draft, view))
    setDraft(null)
  }

  return (
    <div ref={ref} className="h-full w-full touch-none">
      {view && (
        <Stage
          width={width}
          height={height}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          <Layer>
            {image && (
              <KonvaImage
                name="photo"
                image={image}
                x={view.offsetX}
                y={view.offsetY}
                width={view.width}
                height={view.height}
              />
            )}

            {annotations.map((annotation, index) => (
              <AnnotationBox
                key={annotation.id}
                annotation={annotation}
                number={index + 1}
                view={view}
                isSelected={annotation.id === selectedId}
                isEditable={mode === 'select'}
                onSelect={() => onSelect(annotation.id)}
                onChange={(box) => onChange(annotation.id, box)}
              />
            ))}

            {draft && (
              <KonvaRect
                {...normalizeRect(draft)}
                stroke="#38bdf8"
                strokeWidth={2}
                dash={[6, 4]}
                listening={false}
              />
            )}
          </Layer>
        </Stage>
      )}
    </div>
  )
}