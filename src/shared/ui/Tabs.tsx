import { motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

export type TabItem = { id: string; label: string }

type Props = {
  tabs: TabItem[]
  active: string
  onChange: (id: string) => void
  className?: string
}

export function Tabs({ tabs, active, onChange, className }: Props) {
  const reduced = useReducedMotion()

  return (
    <div
      className={cn(
        'inline-flex gap-1 p-1 rounded-chip bg-app-surface border border-app-border',
        className,
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative px-4 py-2 text-sm rounded-chip transition-colors duration-200',
              isActive ? 'text-app-text' : 'text-app-muted hover:text-app-text',
            )}
          >
            {isActive && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 rounded-chip bg-app-elevated border border-app-border-strong shadow-sm"
                transition={
                  reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }
                }
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
