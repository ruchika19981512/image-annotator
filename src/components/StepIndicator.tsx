import { Check } from 'lucide-react'
import type { Step } from '../types/flow'

const STEPS: { id: Step; label: string }[] = [
  { id: 'capture', label: 'Capture' },
  { id: 'review', label: 'Review' },
  { id: 'annotate', label: 'Annotate' },
]

type StepIndicatorProps = {
  current: Step
}

export function StepIndicator({ current }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((step) => step.id === current)

  return (
    <ol className="flex items-center gap-2 text-sm">
      {STEPS.map((step, i) => {
        const isDone = i < currentIndex
        const isCurrent = i === currentIndex

        let circle = 'border border-zinc-700 text-zinc-500'
        if (isCurrent) circle = 'bg-white text-zinc-950'
        if (isDone) circle = 'bg-zinc-700 text-zinc-200'

        return (
          <li key={step.id} className="flex items-center gap-2" aria-current={isCurrent ? 'step' : undefined}>
            {i > 0 && <span className="h-px w-4 bg-zinc-700 sm:w-8" aria-hidden="true" />}
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${circle}`}>
              {isDone ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : i + 1}
            </span>
            <span className={isCurrent ? 'font-medium text-white' : 'sr-only text-zinc-500 sm:not-sr-only'}>
              {step.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}