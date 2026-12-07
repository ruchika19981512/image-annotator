import {
  annotationReducer,
  initialAnnotationState,
  type AnnotationAction,
  type AnnotationState,
} from './annotationReducer'

export type HistoryState = {
  past: AnnotationState[]
  present: AnnotationState
  future: AnnotationState[]
  lastAction: AnnotationAction | null
}

export type HistoryAction = AnnotationAction | { type: 'undo' } | { type: 'redo' }

const LIMIT = 50

export const initialHistoryState: HistoryState = {
  past: [],
  present: initialAnnotationState,
  future: [],
  lastAction: null,
}

export function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  if (action.type === 'undo') {
    const previous = state.past.at(-1)
    if (!previous) return state
    return {
      past: state.past.slice(0, -1),
      present: previous,
      future: [state.present, ...state.future],
      lastAction: null,
    }
  }

  if (action.type === 'redo') {
    const [next, ...rest] = state.future
    if (!next) return state
    return { past: [...state.past, state.present], present: next, future: rest, lastAction: null }
  }

  const present = annotationReducer(state.present, action)
  if (present === state.present) return state

  // Selecting a box isn't an edit, so it doesn't go into history
  if (action.type === 'select') return { ...state, present }

  // Typing a label: one undo step for the whole word, not one per letter
  const last = state.lastAction
  if (action.type === 'rename' && last?.type === 'rename' && last.id === action.id) {
    return { ...state, present, lastAction: action }
  }

  return {
    past: [...state.past, state.present].slice(-LIMIT),
    present,
    future: [],
    lastAction: action,
  }
}