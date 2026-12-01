import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

type Tone = 'neutral' | 'accent' | 'success' | 'danger' | 'warning'

const tones: Record<Tone, string> = {
  neutral: 'bg-app-text/[0.06] text-app-muted border-app-border',
  accent: 'bg-app-accent/12 text-app-accent border-app-accent/40',
  success: 'bg-app-success/12 text-app-success border-app-success/40',
  danger: 'bg-app-danger/12 text-app-danger border-app-danger/40',
  warning: 'bg-app-warning/12 text-app-warning border-app-warning/40',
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
        'inline-flex items-center gap-1 rounded-chip border px-2.5 py-1 text-xs font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
