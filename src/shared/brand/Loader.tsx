import { motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'

type Props = { variant?: 'food' | 'ride'; label?: string }

export function Loader({ variant = 'food', label }: Props) {
  const reduced = useReducedMotion()
  const isRide = variant === 'ride'
  const text = label ?? (isRide ? 'Buscando tu viaje…' : 'Preparando tu pedido…')

  return (
    <div
      role="status"
      data-app={isRide ? 'rides' : 'go'}
      className="inline-flex flex-col items-center gap-3 text-app-text"
    >
      <svg viewBox="0 0 120 48" className="h-12 w-32 overflow-visible text-app-accent" aria-hidden="true">
        <path d="M8 36h104" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2" strokeLinecap="round" />
        <motion.path
          d="M8 36h104"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={reduced ? { pathLength: 1 } : { pathLength: [0, 1, 0] }}
          transition={reduced ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.g
          animate={reduced ? { x: 60 } : { x: [12, 104, 12] }}
          transition={reduced ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          {isRide ? (
            <>
              <path d="M0 30 14 20h20l10 10Z" fill="currentColor" />
              <rect x="5" y="26" width="34" height="4" rx="2" fill="currentColor" fillOpacity="0.5" />
              <circle cx="12" cy="31" r="3" fill="var(--app-surface)" />
              <circle cx="30" cy="31" r="3" fill="var(--app-surface)" />
            </>
          ) : (
            <>
              <circle cx="4" cy="30" r="4" fill="currentColor" />
              <circle cx="24" cy="30" r="4" fill="currentColor" />
              <rect x="1" y="20" width="22" height="7" rx="2.5" fill="currentColor" fillOpacity="0.75" />
              <rect x="9" y="15" width="10" height="6" rx="2" fill="currentColor" />
            </>
          )}
        </motion.g>
      </svg>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="text-sm text-app-muted">
        {text}
      </span>
    </div>
  )
}
