import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { BrandLogo } from './BrandLogo'

type Props = { onDone: () => void; variant?: 'go' | 'rides' }

export function Splash({ onDone, variant = 'go' }: Props) {
  const reduced = useReducedMotion()
  useEffect(() => {
    const t = setTimeout(onDone, reduced ? 300 : 2400)
    return () => clearTimeout(t)
  }, [onDone, reduced])

  const isRides = variant === 'rides'

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center overflow-hidden',
        isRides ? 'bg-gradient-to-b from-[#061226] via-[#102a54] to-[#1a0f3d]' : 'bg-sunset',
      )}
    >
      {!isRides && (
        <motion.div
          className="absolute bottom-[-10%] left-1/2 -translate-x-1/2 w-[140vmax] h-[140vmax] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,210,63,0.7) 0%, rgba(255,138,61,0.0) 60%)' }}
          initial={{ y: 120, opacity: 0.6 }}
          animate={{ y: reduced ? 0 : -40, opacity: 1 }}
          transition={{ duration: reduced ? 0 : 1.6, ease: 'easeOut' }}
        />
      )}
      {isRides && (
        <div className="absolute inset-0 opacity-30" aria-hidden="true">
          <svg className="absolute bottom-0 left-0 right-0 w-full h-1/2" viewBox="0 0 800 200" preserveAspectRatio="none">
            {Array.from({ length: 13 }).map((_, i) => (
              <line key={i} x1={400} y1={0} x2={i * 66} y2={200} stroke="#00E5FF" strokeOpacity="0.35" />
            ))}
          </svg>
        </div>
      )}
      <div className="relative flex flex-col items-center gap-4">
        <BrandLogo variant={variant} animated size={260} />
        <motion.div
          className="text-vice-text/80 font-body tracking-widest text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.7, 1] }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          {isRides ? 'ViceRides' : 'ViceGO & ViceRides'}
        </motion.div>
      </div>
    </div>
  )
}
