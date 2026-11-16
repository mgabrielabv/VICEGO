import { cn } from '../lib/cn'

type Props = {
  selected?: boolean
  children: React.ReactNode
  onClick?: () => void
  className?: string
}

export function Chip({ selected, children, onClick, className }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-chip px-4 py-1.5 text-sm font-medium border transition-colors',
        selected
          ? 'bg-vice-pink/20 border-vice-pink text-vice-text shadow-glow [--glow:var(--vice-pink)]'
          : 'bg-white/5 border-white/15 text-vice-muted hover:text-vice-text',
        className,
      )}
    >
      {children}
    </button>
  )
}
