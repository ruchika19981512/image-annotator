import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkCameraSupport, toCameraError } from './cameraErrors'

describe('toCameraError', () => {
  it.each([
    ['NotAllowedError', 'permission-denied'],
    ['SecurityError', 'permission-denied'],
    ['NotFoundError', 'no-camera'],
    ['NotReadableError', 'camera-busy'],
  ])('maps %s to %s', (name, kind) => {
    const error = toCameraError(new DOMException('failed', name))

    expect(error.kind).toBe(kind)
    expect(error.message).not.toBe('')
  })

  it('falls back to unknown for anything else', () => {
    expect(toCameraError(new Error('boom')).kind).toBe('unknown')
    expect(toCameraError('just a string').kind).toBe('unknown')
    expect(toCameraError(null).kind).toBe('unknown')
  })
})

describe('checkCameraSupport', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns null when the page is secure and the camera API exists', () => {
    vi.stubGlobal('isSecureContext', true)
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: vi.fn() } })

    expect(checkCameraSupport()).toBeNull()
  })

  it('reports an insecure page', () => {
    vi.stubGlobal('isSecureContext', false)

    expect(checkCameraSupport()?.kind).toBe('insecure-context')
  })

  it('reports a browser without camera support', () => {
    vi.stubGlobal('isSecureContext', true)
    vi.stubGlobal('navigator', {})

    expect(checkCameraSupport()?.kind).toBe('not-supported')
  })
})