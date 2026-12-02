import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

type Tone = 'neutral' | 'accent' | 'success' | 'danger' | 'warning'

const tones: Record<Tone, string> = {
  neutral: 'bg-app-elevated text-app-muted',
  accent: 'bg-app-accent/12 text-app-accent',
  success: 'bg-app-success/12 text-app-success',
  danger: 'bg-app-danger/12 text-app-danger',
  warning: 'bg-app-warning/12 text-app-warning',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-chip px-2.5 py-1 text-xs font-semibold',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
