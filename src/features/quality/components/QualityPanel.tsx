import { CircleCheck, CircleX, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { CapturedPhoto, CaptureSource } from '../../../types/photo'
import type { QualityLevel } from '../../../types/quality'
import { useQualityReport } from '../hooks/useQualityReport'

const LEVELS: Record<QualityLevel, { text: string; icon: LucideIcon; className: string }> = {
  good: { text: 'Good', icon: CircleCheck, className: 'bg-emerald-500/15 text-emerald-300' },
  fair: { text: 'Fair', icon: TriangleAlert, className: 'bg-amber-500/15 text-amber-300' },
  poor: { text: 'Poor', icon: CircleX, className: 'bg-red-500/15 text-red-300' },
}

const SUMMARY: Record<QualityLevel, { title: string; text: string }> = {
  good: { title: 'Good to go', text: 'This photo is clear enough to annotate.' },
  fair: { title: 'Usable', text: 'You can annotate it, but a retake may give a better result.' },
  poor: { title: 'Retake recommended', text: 'Small details will be hard to see and mark.' },
}

const SOURCE_LABELS: Record<CaptureSource, string> = {
  'image-capture': 'Full photo',
  canvas: 'Video frame',
  upload: 'Uploaded photo',
}

type QualityPanelProps = {
  photo: CapturedPhoto
}

export function QualityPanel({ photo }: QualityPanelProps) {
  const { report, isAnalyzing, failed } = useQualityReport(photo)

  if (isAnalyzing) {
    return <p role="status" className="text-sm text-zinc-400">Checking photo quality…</p>
  }

  if (failed || !report) {
    return (
      <p role="status" className="text-sm text-zinc-400">
        Couldn't check the quality, but you can still use this photo.
      </p>
    )
  }

  const summary = SUMMARY[report.overall]

  return (
    <section aria-label="Photo quality">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{summary.title}</h2>
          <p className="mt-1 text-sm text-zinc-400">{summary.text}</p>
        </div>
        <LevelBadge level={report.overall} />
      </div>

      <ul className="mt-4 divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900">
        {report.checks.map((check) => (
          <li key={check.name} className="px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{check.label}</p>
                <p className="text-sm text-zinc-400">{check.detail}</p>
              </div>
              <LevelBadge level={check.level} />
            </div>
            {check.advice && <p className="mt-1.5 text-sm text-amber-200/80">{check.advice}</p>}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zinc-500">
        File size {report.fileSize} · {SOURCE_LABELS[photo.source]}
      </p>
    </section>
  )
}

function LevelBadge({ level }: { level: QualityLevel }) {
  const { text, icon: Icon, className } = LEVELS[level]

  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${className}`}>
      <Icon size={14} aria-hidden="true" />
      {text}
    </span>
  )
}