import { useEffect, useState } from 'react'
import type { CapturedPhoto } from '../../../types/photo'
import type { QualityReport } from '../../../types/quality'
import { measurePixels } from '../lib/pixelStats'
import { rateQuality } from '../lib/rateQuality'

type Analysis = {
  photo: CapturedPhoto
  report: QualityReport | null
}

export function useQualityReport(photo: CapturedPhoto) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null)

  useEffect(() => {
    let cancelled = false

    measurePixels(photo.blob)
      .then((stats) => {
        if (cancelled) return
        const report = rateQuality(
          { width: photo.width, height: photo.height, sizeBytes: photo.blob.size },
          stats,
        )
        setAnalysis({ photo, report })
      })
      .catch((err) => {
        console.error('Quality check failed', err)
        if (!cancelled) setAnalysis({ photo, report: null })
      })

    return () => {
      cancelled = true
    }
  }, [photo])

  // A result only counts if it belongs to the photo on screen right now
  const current = analysis?.photo === photo ? analysis : null

  return {
    report: current?.report ?? null,
    isAnalyzing: current === null,
    failed: current !== null && current.report === null,
  }
}