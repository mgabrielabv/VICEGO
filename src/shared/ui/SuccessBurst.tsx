import { AnimatePresence, motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'

const sparks = [
  { x: -58, y: -34, delay: 0.04, color: 'var(--accent)' },
  { x: 48, y: -48, delay: 0.1, color: 'var(--accent-2)' },
  { x: -72, y: 22, delay: 0.16, color: 'var(--accent-strong)' },
  { x: 66, y: 26, delay: 0.08, color: 'var(--accent)' },
  { x: -24, y: -70, delay: 0.2, color: 'var(--accent-2)' },
  { x: 22, y: 66, delay: 0.12, color: 'var(--accent-strong)' },
]

export function SuccessBurst({ open, label = 'Confirmado' }: { open: boolean; label?: string }) {
  const reduced = useReducedMotion()

  return (
    <AnimatePresence>
      {open && (
        <div className="flex flex-col items-center justify-center py-6" role="status" aria-live="polite">
          <div className="relative grid h-20 w-20 place-items-center">
            {!reduced &&
              sparks.map((spark, i) => (
                <motion.span
                  key={i}
                  className="absolute h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: spark.color }}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                  animate={{ opacity: [0, 1, 0], x: spark.x, y: spark.y, scale: 1 }}
                  transition={{ duration: 0.85, delay: spark.delay, ease: 'easeOut' }}
                />
              ))}
            <motion.div
              className="grid h-16 w-16 place-items-center rounded-full bg-app-accent/12 border border-app-accent/40"
              initial={reduced ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.3 }}
            >
              <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
                <motion.path
                  d="M8 17.5l6 6L26 11"
                  stroke="var(--accent)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 0.15 }}
                />
              </svg>
            </motion.div>
          </div>
          <p className="mt-3 font-display text-lg text-app-text">{label}</p>
        </div>
      )}
    </AnimatePresence>
  )
}
