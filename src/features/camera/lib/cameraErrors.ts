import type { CameraError, CameraErrorKind } from '../../../types/camera'

const messages: Record<CameraErrorKind, string> = {
    'permission-denied':
        'Camera access is blocked. Allow camera access in your browser settings and try again.',
    'no-camera': 'No camera was found on this device. You can upload a photo instead.',
    'camera-busy': 'The camera is being used by another app. Close that app and try again.',
    'insecure-context': 'The camera only works on a secure (https) connection.',
    'not-supported':
        "This browser can't access the camera. Try the latest Chrome, Safari or Edge, or upload a photo.",
    unknown: 'Something went wrong while starting the camera. Please try again.',
}

export function makeCameraError(kind: CameraErrorKind): CameraError {
  return { kind, message: messages[kind] }
}


// getUserMedia rejects with a DOMException; its `name` tells us what went wrong
export function toCameraError(error: unknown): CameraError {
  switch (getErrorName(error)) {
    case 'NotAllowedError':
    case 'SecurityError':
      return makeCameraError('permission-denied')
    case 'NotFoundError':
      return makeCameraError('no-camera')
    case 'NotReadableError':
      return makeCameraError('camera-busy')
    default:
      return makeCameraError('unknown')
  }
}

// Things we can check before showing the permission prompt
export function checkCameraSupport(): CameraError | null {
  if (!window.isSecureContext) return makeCameraError('insecure-context')
  if (!navigator.mediaDevices?.getUserMedia) return makeCameraError('not-supported')
  return null
}

export function getErrorName(error: unknown): string {
      if (typeof error === 'object' && error !== null && 'name' in error) {
    return String(error.name)
  }
  return ''
}