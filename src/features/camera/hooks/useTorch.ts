import { useState } from 'react'

export function useTorch(track: MediaStreamTrack | null) {
  // The torch belongs to one track; a new track (switch camera, retake) always starts with it off
  const [litTrack, setLitTrack] = useState<MediaStreamTrack | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isSupported = supportsTorch(track)
  const isOn = track !== null && litTrack === track

  async function toggle() {
    if (!track || !isSupported) return

    const next = !isOn
    setIsBusy(true)
    setError(null)
    try {
      await track.applyConstraints({ advanced: [{ torch: next }] })
      // Trust what the camera reports after the change, not what we asked for
      const actuallyOn = track.getSettings().torch ?? next
      setLitTrack(actuallyOn ? track : null)
    } catch (err) {
      console.error('Torch toggle failed', err)
      setError("Couldn't change the flash. Please try again.")
    } finally {
      setIsBusy(false)
    }
  }

  return { isSupported, isOn, isBusy, error, toggle }
}

function supportsTorch(track: MediaStreamTrack | null) {
  if (!track || typeof track.getCapabilities !== 'function') return false
  return track.getCapabilities().torch === true
}