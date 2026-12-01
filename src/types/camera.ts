export type CameraStatus = 'idle' | 'starting' | 'ready' | 'error'

export type FacingMode = 'user' | 'environment'

export type CameraErrorKind =
  | 'permission-denied'
  | 'no-camera'
  | 'camera-busy'
  | 'insecure-context'
  | 'not-supported'
  | 'unknown'

export type CameraError = {
  kind: CameraErrorKind
  message: string
}