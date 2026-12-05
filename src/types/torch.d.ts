// The torch setting comes from the Image Capture spec, which TypeScript's DOM types don't fully include
interface MediaTrackCapabilities {
  torch?: boolean
}

interface MediaTrackConstraintSet {
  torch?: boolean
}

interface MediaTrackSettings {
  torch?: boolean
}