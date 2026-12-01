import { cn } from '../lib/cn'

type Props = { className?: string }

export function Skeleton({ className }: Props) {
  return (
    <div
      className={cn('shimmer rounded-card bg-app-elevated', className)}
      aria-hidden="true"
    />
  )
}
