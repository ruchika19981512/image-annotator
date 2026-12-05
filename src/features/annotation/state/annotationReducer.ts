import type { Annotation, Rect } from '../../../types/annotation'

export type AnnotationState = {
  items: Annotation[]
  selectedId: string | null
}

export type AnnotationAction =
  | { type: 'add'; annotation: Annotation }
  | { type: 'update'; id: string; box: Rect }
  | { type: 'rename'; id: string; label: string }
  | { type: 'delete'; id: string }
  | { type: 'select'; id: string | null }

export const initialAnnotationState: AnnotationState = { items: [], selectedId: null }

// Smaller than 1% of the photo is almost always an accidental tap, not a real box
const MIN_SIZE = 0.01

export function annotationReducer(
  state: AnnotationState,
  action: AnnotationAction,
): AnnotationState {
  switch (action.type) {
    case 'add': {
      const { width, height } = action.annotation
      if (width < MIN_SIZE || height < MIN_SIZE) return state
      return {
        items: [...state.items, action.annotation],
        selectedId: action.annotation.id,
      }
    }

    case 'update':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.id ? { ...item, ...action.box } : item,
        ),
      }

    case 'rename':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.id ? { ...item, label: action.label } : item,
        ),
      }

    case 'delete':
      return {
        items: state.items.filter((item) => item.id !== action.id),
        selectedId: state.selectedId === action.id ? null : state.selectedId,
      }

    case 'select':
      return { ...state, selectedId: action.id }
  }
}

// The id is made here, outside the reducer, so the reducer stays pure
export function createAnnotation(box: Rect): Annotation {
  return { id: crypto.randomUUID(), ...box, label: '' }
}