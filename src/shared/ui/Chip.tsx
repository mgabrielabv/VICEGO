import { cn } from '../lib/cn'

type Props = {
  selected?: boolean
  children: React.ReactNode
  onClick?: () => void
  className?: string
  disabled?: boolean
}

export function Chip({ selected, children, onClick, className, disabled }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        'rounded-chip px-4 py-2 text-sm font-medium border transition-colors duration-200',
        'disabled:opacity-40 disabled:pointer-events-none',
        selected
          ? 'bg-app-accent/12 border-app-accent/60 text-app-accent'
          : 'bg-app-surface border-app-border-strong text-app-muted hover:text-app-text hover:border-app-accent/40',
        className,
      )}
    >
      {children}
    </button>
  )
}
