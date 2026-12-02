import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

type Props = { onDone: () => void; variant?: 'go' | 'rides' }

export function Splash({ onDone, variant = 'go' }: Props) {
  const reduced = useReducedMotion()
  const isRides = variant === 'rides'
  const label = isRides ? 'ViceRides' : 'ViceGO'

  useEffect(() => {
    const timer = setTimeout(onDone, reduced ? 260 : 2000)
    return () => clearTimeout(timer)
  }, [onDone, reduced])

  return (
    <div
      data-app={variant}
      role="status"
      aria-label={`Cargando ${label}`}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-app-bg text-app-text"
    >
      <motion.div
        className="absolute h-[70vmax] w-[70vmax] rounded-full blur-3xl"
        style={{
          background: isRides
            ? 'radial-gradient(circle, rgba(168,85,247,0.18) 0%, rgba(124,58,237,0.06) 50%, transparent 72%)'
            : 'radial-gradient(circle, rgba(255,61,145,0.16) 0%, rgba(40,216,208,0.07) 48%, transparent 72%)',
        }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: reduced ? 1 : [0, 1, 0.85], scale: reduced ? 1 : [0.85, 1.04, 1] }}
        transition={{ duration: reduced ? 0 : 1.5, ease: 'easeOut' }}
        aria-hidden="true"
      />

      {isRides ? (
        <svg
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-1/3 w-full opacity-20"
          viewBox="0 0 800 220"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M290 0 110 220M510 0 690 220" stroke="#A855F7" strokeWidth="1.5" />
          <path d="M400 0v220" stroke="#E65AAE" strokeDasharray="10 14" strokeWidth="1.5" opacity="0.65" />
        </svg>
      ) : (
        <svg
          className="pointer-events-none absolute bottom-0 left-1/2 h-44 w-[min(92vw,520px)] -translate-x-1/2 opacity-20"
          viewBox="0 0 520 180"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="vicego-splash-sun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF6B78" />
              <stop offset="100%" stopColor="#FF3D91" />
            </linearGradient>
          </defs>
          <path d="M120 180a140 140 0 0 1 280 0Z" fill="url(#vicego-splash-sun)" opacity="0.45" />
          <line x1="145" y1="126" x2="375" y2="126" stroke="var(--app-bg)" strokeWidth="4" />
          <line x1="130" y1="146" x2="390" y2="146" stroke="var(--app-bg)" strokeWidth="4" />
          <line x1="120" y1="164" x2="400" y2="164" stroke="var(--app-bg)" strokeWidth="4" />
        </svg>
      )}

      <div className="relative flex flex-col items-center">
        <motion.svg
          width="72"
          height="72"
          viewBox="0 0 72 72"
          fill="none"
          className="text-app-accent"
          aria-hidden="true"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <rect x="1" y="1" width="70" height="70" rx="22" stroke="currentColor" strokeOpacity="0.35" />
          {isRides ? (
            <>
              <motion.path
                d="M24 56 33 16h6l9 40"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduced ? 0 : 0.9, ease: 'easeInOut' }}
              />
              <motion.path
                d="M28 42h16M27 49h18"
                stroke="currentColor"
                strokeOpacity="0.55"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduced ? 0 : 0.6, duration: reduced ? 0 : 0.35 }}
              />
            </>
          ) : (
            <>
              <motion.circle
                cx="36"
                cy="36"
                r="16"
                stroke="currentColor"
                strokeWidth="2.5"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduced ? 0 : 0.9, ease: 'easeInOut' }}
              />
              <motion.path
                d="M36 20v32M20 36h32"
                stroke="currentColor"
                strokeOpacity="0.5"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduced ? 0 : 0.6, duration: reduced ? 0 : 0.35 }}
              />
            </>
          )}
          <motion.circle
            cx="50"
            cy="22"
            r="3.5"
            fill="currentColor"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: reduced ? 0 : 0.85, duration: reduced ? 0 : 0.3 }}
          />
        </motion.svg>

        <motion.p
          className="mt-7 font-display text-3xl tracking-tight"
          initial={{ opacity: 0, y: reduced ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 0.35, duration: reduced ? 0 : 0.5 }}
        >
          VICE<span className="text-app-accent">{isRides ? 'RIDES' : 'GO'}</span>
        </motion.p>

        <motion.div
          className="mt-5 h-px w-24 bg-app-accent/70"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: reduced ? 0 : 0.7, duration: reduced ? 0 : 0.6, ease: 'easeOut' }}
          aria-hidden="true"
        />
        <motion.p
          className="mt-5 text-xs uppercase tracking-[0.28em] text-app-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduced ? 0 : 0.95, duration: reduced ? 0 : 0.4 }}
        >
          {isRides ? 'Muévete mejor' : 'Lo que se antoja'}
        </motion.p>
      </div>
    </div>
  )
}
