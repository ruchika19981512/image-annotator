import type { CapturedPhoto } from '../../../types/photo'
import type { QualityLevel } from '../../../types/quality'
import { useQualityReport } from '../hooks/useQualityReport'

const LEVELS: Record<QualityLevel, { label: string; icon: string; className: string }> = {
  good: { label: 'Good', icon: '✓', className: 'bg-green-100 text-green-800' },
  fair: { label: 'Fair', icon: '!', className: 'bg-amber-100 text-amber-800' },
  poor: { label: 'Poor', icon: '✕', className: 'bg-red-100 text-red-800' },
}

const SUMMARY: Record<QualityLevel, string> = {
  good: 'Good photo — ready to annotate.',
  fair: 'Usable, but could be better.',
  poor: 'Hard to annotate — retaking is recommended.',
}

type QualityPanelProps = {
  photo: CapturedPhoto
}

export function QualityPanel({ photo }: QualityPanelProps) {
  const { report, isAnalyzing, failed } = useQualityReport(photo)

  if (isAnalyzing) {
    return (
      <p role="status" className="p-4 text-sm text-slate-600">
        Checking photo quality…
      </p>
    )
  }

  if (failed || !report) {
    return (
      <p role="status" className="p-4 text-sm text-slate-600">
        Couldn't check the quality of this photo. You can still use it or retake.
      </p>
    )
  }

  const method = photo.source === 'image-capture' ? 'Full photo' : 'Video frame'

  return (
    <section aria-label="Photo quality" className="space-y-3 p-4">
      <div className="flex items-center gap-3">
        <LevelBadge level={report.overall} />
        <p className="text-sm font-medium text-slate-900">{SUMMARY[report.overall]}</p>
      </div>

      <ul className="space-y-2">
        {report.checks.map((check) => (
          <li key={check.name} className="text-sm">
            <div className="flex items-center gap-3">
              <span className="font-medium text-slate-700">{check.label}</span>
              <span className="ml-auto text-slate-600">{check.detail}</span>
              <LevelBadge level={check.level} />
            </div>
            {check.advice && <p className="mt-1 text-slate-600">{check.advice}</p>}
          </li>
        ))}
      </ul>

      <p className="text-xs text-slate-500">
        File size {report.fileSize} · {method}
      </p>
    </section>
  )
}

function LevelBadge({ level }: { level: QualityLevel }) {
  const style = LEVELS[level]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${style.className}`}
    >
      <span aria-hidden="true">{style.icon}</span>
      {style.label}
    </span>
  )
}