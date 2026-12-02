import { motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { cn } from '../../shared/lib/cn'
import { useAppStore, type Product } from '../../shared/stores/appStore'
import { GoPinIcon, RidesCarIcon } from '../../shared/ui'
import { useAppSwitch } from '../switch/useAppSwitch'

type Props = { compact?: boolean; className?: string }

export function ProductSwitch({ compact = false, className }: Props) {
  const location = useLocation()
  const reduced = useReducedMotion()
  const { lastProduct } = useAppStore()
  const { switchTo } = useAppSwitch()
  const active: Product = location.pathname.startsWith('/rides')
    ? 'rides'
    : location.pathname.startsWith('/go')
      ? 'go'
      : lastProduct

  const options: { id: Product; label: string; icon: typeof GoPinIcon }[] = [
    { id: 'go', label: compact ? 'GO' : 'ViceGO', icon: GoPinIcon },
    { id: 'rides', label: compact ? 'Rides' : 'ViceRides', icon: RidesCarIcon },
  ]

  return (
    <div
      className={cn('inline-flex rounded-chip bg-app-elevated p-1 shadow-sm', className)}
      role="tablist"
      aria-label="Cambiar de producto"
    >
      {options.map(({ id, label, icon: Icon }) => {
        const isActive = active === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => {
              if (!isActive) switchTo({ to: id })
            }}
            className={cn(
              'relative inline-flex items-center justify-center gap-1.5 rounded-chip text-xs font-semibold transition-colors duration-200',
              compact ? 'min-w-[66px] px-2.5 py-1.5' : 'min-w-[104px] px-3.5 py-2',
              isActive ? 'text-app-text' : 'text-app-muted hover:text-app-text',
            )}
          >
            {isActive && (
              <motion.span
                layoutId="product-switch-pill"
                className="absolute inset-0 rounded-chip bg-app-surface shadow-sm"
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <Icon size={compact ? 14 : 16} className={cn('relative z-10', isActive ? 'text-app-accent' : undefined)} />
            <span className="relative z-10">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
