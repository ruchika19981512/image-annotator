import { describe, expect, it } from 'vitest'
import type { Annotation } from '../../../types/annotation'
import { annotationReducer, initialAnnotationState } from './annotationReducer'

function box(id: string, label = ''): Annotation {
  return { id, x: 0.1, y: 0.1, width: 0.2, height: 0.2, label }
}

describe('annotationReducer', () => {
  it('adds a box and selects it', () => {
    const state = annotationReducer(initialAnnotationState, { type: 'add', annotation: box('a') })

    expect(state.items).toHaveLength(1)
    expect(state.selectedId).toBe('a')
  })

  it('ignores a tiny box from an accidental tap', () => {
    const tiny = { ...box('a'), width: 0.002, height: 0.002 }

    const state = annotationReducer(initialAnnotationState, { type: 'add', annotation: tiny })

    expect(state.items).toHaveLength(0)
  })

  it('moves or resizes only the matching box', () => {
    const start = { items: [box('a'), box('b')], selectedId: null }

    const state = annotationReducer(start, {
      type: 'update',
      id: 'b',
      box: { x: 0.5, y: 0.5, width: 0.3, height: 0.1 },
    })

    expect(state.items[0]).toEqual(box('a'))
    expect(state.items[1]).toMatchObject({ id: 'b', x: 0.5, width: 0.3 })
  })

  it('renames a box and keeps its position', () => {
    const start = { items: [box('a')], selectedId: null }

    const state = annotationReducer(start, { type: 'rename', id: 'a', label: 'crack' })

    expect(state.items[0]).toEqual(box('a', 'crack'))
  })

  it('clears the selection when the selected box is deleted', () => {
    const start = { items: [box('a'), box('b')], selectedId: 'a' }

    const state = annotationReducer(start, { type: 'delete', id: 'a' })

    expect(state.items.map((item) => item.id)).toEqual(['b'])
    expect(state.selectedId).toBeNull()
  })

  it('keeps the selection when a different box is deleted', () => {
    const start = { items: [box('a'), box('b')], selectedId: 'a' }

    const state = annotationReducer(start, { type: 'delete', id: 'b' })

    expect(state.selectedId).toBe('a')
  })

  it('never changes the previous state', () => {
    const start = { items: [box('a')], selectedId: null }

    annotationReducer(start, { type: 'rename', id: 'a', label: 'rust' })

    expect(start.items[0].label).toBe('')
  })
})