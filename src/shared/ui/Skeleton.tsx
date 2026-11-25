import { cn } from '../lib/cn'

type Props = { className?: string }

export function Skeleton({ className }: Props) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-card bg-gradient-to-r from-vice-violet/40 via-white/10 to-vice-violet/40 bg-[length:200%_100%]',
        className,
      )}
      aria-hidden="true"
    />
  )
}
