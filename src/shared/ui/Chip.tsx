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
        'rounded-chip px-4 py-2 text-sm font-medium transition-all duration-200',
        'disabled:opacity-40 disabled:pointer-events-none',
        selected
          ? 'bg-app-accent text-white shadow-sm'
          : 'bg-app-surface text-app-muted shadow-sm hover:text-app-text hover:bg-app-elevated/70 dark:border dark:border-app-border',
        className,
      )}
    >
      {children}
    </button>
  )
}
