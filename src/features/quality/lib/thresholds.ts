// Megapixels: 2 MP ≈ one 1080p frame, 8 MP ≈ a normal phone photo
export const RESOLUTION_MP = { fair: 2, good: 8 }

// Average brightness from 0 (black) to 255 (white)
export const BRIGHTNESS = { tooDark: 50, dim: 80, bright: 190, tooBright: 215 }

// Width of the small copy we analyse: fast on phones, accurate enough for brightness
export const ANALYSIS_WIDTH = 512