import { describe, expect, it } from 'vitest'
import { historyReducer, initialHistoryState, type HistoryState } from './historyReducer'
import { createAnnotation } from './annotationReducer'

const box = { x: 0.1, y: 0.1, width: 0.3, height: 0.3 }

function withOneBox(): HistoryState {
  return historyReducer(initialHistoryState, { type: 'add', annotation: createAnnotation(box) })
}

describe('historyReducer', () => {
  it('undo removes the last added box and redo brings it back', () => {
    const added = withOneBox()
    const undone = historyReducer(added, { type: 'undo' })
    expect(undone.present.items).toHaveLength(0)

    const redone = historyReducer(undone, { type: 'redo' })
    expect(redone.present.items).toHaveLength(1)
  })

  it('does nothing when there is nothing to undo or redo', () => {
    expect(historyReducer(initialHistoryState, { type: 'undo' })).toBe(initialHistoryState)
    expect(historyReducer(initialHistoryState, { type: 'redo' })).toBe(initialHistoryState)
  })

  it('a new edit clears the redo list', () => {
    const undone = historyReducer(withOneBox(), { type: 'undo' })
    const edited = historyReducer(undone, { type: 'add', annotation: createAnnotation(box) })
    expect(edited.future).toHaveLength(0)
  })

  it('selecting a box is not an undo step', () => {
    const added = withOneBox()
    const selected = historyReducer(added, { type: 'select', id: null })
    expect(selected.past).toHaveLength(added.past.length)
  })

  it('typing a label is one undo step, not one per letter', () => {
    const added = withOneBox()
    const id = added.present.items[0].id
    let state = historyReducer(added, { type: 'rename', id, label: 'D' })
    state = historyReducer(state, { type: 'rename', id, label: 'Do' })
    state = historyReducer(state, { type: 'rename', id, label: 'Door' })

    const undone = historyReducer(state, { type: 'undo' })
    expect(undone.present.items[0].label).toBe('')
  })
})