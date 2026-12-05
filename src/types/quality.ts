export type QualityLevel = 'good' | 'fair' | 'poor'

export type QualityCheck = {
  name: 'resolution' | 'brightness' | 'sharpness'
  label: string
  level: QualityLevel
  detail: string
  advice: string | null
}

export type QualityReport = {
  overall: QualityLevel
  checks: QualityCheck[]
  fileSize: string
}