// Megapixels: 2 MP ≈ one 1080p frame, 8 MP ≈ a normal phone photo
export const RESOLUTION_MP = { fair: 2, good: 8 }

// Average brightness from 0 (black) to 255 (white)
export const BRIGHTNESS = { tooDark: 50, dim: 80, bright: 190, tooBright: 215 }

// Blur score (Laplacian variance): higher means more sharp edges.
// Starting values, tuned on our own test photos
export const SHARPNESS = { fair: 60, good: 120 }

// Width of the small copy we analyse: fast on phones, accurate enough for these checks
export const ANALYSIS_WIDTH = 512