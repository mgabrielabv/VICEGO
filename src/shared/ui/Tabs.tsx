import { motion } from 'framer-motion'
import { cn } from '../lib/cn'

export type TabItem = { id: string; label: string }

type Props = {
  tabs: TabItem[]
  active: string
  onChange: (id: string) => void
  className?: string
}

export function Tabs({ tabs, active, onChange, className }: Props) {
  return (
    <div className={cn('inline-flex gap-1 p-1 rounded-chip bg-white/5 border border-white/10', className)} role="tablist">
      {tabs.map((tab) => {
        const isActive = tab.id === active
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative px-4 py-2 text-sm rounded-chip transition-colors',
              isActive ? 'text-vice-text' : 'text-vice-muted hover:text-vice-text',
            )}
          >
            {isActive && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 rounded-chip bg-vice-pink/25 border border-vice-pink/40"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
