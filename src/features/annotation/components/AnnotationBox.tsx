import { useEffect, useRef } from 'react'
import { Label, Rect as KonvaRect, Tag, Text, Transformer } from 'react-konva'
import type Konva from 'konva'
import type { KonvaEventObject } from 'konva/lib/Node'
import type { Annotation, Rect } from '../../../types/annotation'
import { toFraction, toScreen, type ImageView } from '../lib/coords'

const ACCENT = '#38bdf8' // Tailwind sky-400, same as the selected list row
const NORMAL = '#ffffff'

type AnnotationBoxProps = {
  annotation: Annotation
  number: number
  view: ImageView
  isSelected: boolean
  isEditable: boolean
  onSelect: () => void
  onChange: (box: Rect) => void
}

export function AnnotationBox({
  annotation,
  number,
  view,
  isSelected,
  isEditable,
  onSelect,
  onChange,
}: AnnotationBoxProps) {
  const shapeRef = useRef<Konva.Rect>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const rect = toScreen(annotation, view)
  const showHandles = isSelected && isEditable

  // The resize handles have to be told which shape they control
  useEffect(() => {
    if (showHandles && shapeRef.current && transformerRef.current) {
      transformerRef.current.nodes([shapeRef.current])
      transformerRef.current.getLayer()?.batchDraw()
    }
  }, [showHandles])

  function handleDragEnd(event: KonvaEventObject<DragEvent>) {
    onChange(
      toFraction({ x: event.target.x(), y: event.target.y(), width: rect.width, height: rect.height }, view),
    )
  }

  function handleTransformEnd() {
    const node = shapeRef.current
    if (!node) return
    // Konva resizes by scaling the shape; turn that into a real width/height and reset the scale
    const width = node.width() * node.scaleX()
    const height = node.height() * node.scaleY()
    node.scaleX(1)
    node.scaleY(1)
    onChange(toFraction({ x: node.x(), y: node.y(), width, height }, view))
  }

  const color = isSelected ? ACCENT : NORMAL
  const tagText = annotation.label ? `${number} · ${annotation.label}` : String(number)
  // Bigger handles on touch screens so a finger can grab them
  const handleSize = window.matchMedia('(pointer: coarse)').matches ? 24 : 10

  return (
    <>
      <KonvaRect
        ref={shapeRef}
        x={rect.x}
        y={rect.y}
        width={rect.width}
        height={rect.height}
        stroke={color}
        strokeWidth={2}
        shadowColor="black"
        shadowBlur={4}
        shadowOpacity={0.6}
        shadowForStrokeEnabled
        fill={isSelected ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.06)'}
        draggable={isEditable}
        listening={isEditable}
        onPointerDown={onSelect}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
        dragBoundFunc={(pos) => ({
          x: Math.min(Math.max(pos.x, view.offsetX), view.offsetX + view.width - rect.width),
          y: Math.min(Math.max(pos.y, view.offsetY), view.offsetY + view.height - rect.height),
        })}
      />

      <Label x={rect.x} y={rect.y < 24 ? rect.y + 2 : rect.y - 24} listening={false}>
        <Tag fill={color} cornerRadius={4} />
        <Text text={tagText} padding={4} fontSize={13} fontStyle="bold" fill="#09090b" />
      </Label>

      {showHandles && (
        <Transformer
          ref={transformerRef}
          rotateEnabled={false}
          keepRatio={false}
          ignoreStroke
          anchorSize={handleSize}
          anchorCornerRadius={handleSize / 2}
          anchorFill="#ffffff"
          anchorStroke={ACCENT}
          borderStroke={ACCENT}
          boundBoxFunc={(oldBox, newBox) => (newBox.width < 10 || newBox.height < 10 ? oldBox : newBox)}
        />
      )}
    </>
  )
}