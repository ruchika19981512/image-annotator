import { useEffect, type RefObject } from 'react'

type CameraViewProps = {
  stream: MediaStream
  videoRef: RefObject<HTMLVideoElement | null>
  mirrored: boolean
}

export function CameraView({ stream, videoRef, mirrored }: CameraViewProps) {
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.srcObject = stream
    return () => {
      video.srcObject = null
    }
  }, [stream, videoRef])

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className={`h-full w-full object-contain ${mirrored ? '-scale-x-100' : ''}`}
    />
  )
}