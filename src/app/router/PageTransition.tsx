import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'

export function PageTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  if (reduced) return <>{children}</>
  return (
    <motion.div
      initial={{ clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', opacity: 0.85 }}
      animate={{ clipPath: 'polygon(0 0, 120% 0, 100% 100%, 0 100%)', opacity: 1 }}
      exit={{ clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)', opacity: 0.85 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className="min-h-screen"
      style={{
        backgroundImage: 'linear-gradient(135deg, rgba(43,10,74,0.15), rgba(255,46,147,0.08), rgba(255,138,61,0.08))',
      }}
    >
      {children}
    </motion.div>
  )
}
