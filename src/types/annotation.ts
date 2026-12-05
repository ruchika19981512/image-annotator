// Positions are fractions of the photo (0 to 1), not screen pixels,
// so a box stays on the same spot of the photo at any screen size
export type Annotation = {
  id: string
  x: number
  y: number
  width: number
  height: number
  label: string
}

export type Rect = {
  x: number
  y: number
  width: number
  height: number
}


export type AnnotationMode = 'draw' | 'select'