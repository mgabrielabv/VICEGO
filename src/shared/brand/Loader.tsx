import { motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'

type Props = { variant?: 'food' | 'ride'; label?: string }

export function Loader({ variant = 'food', label }: Props) {
  const reduced = useReducedMotion()
  const color = variant === 'food' ? '#FF8A3D' : '#00E5FF'
  const text = label ?? (variant === 'food' ? 'Preparando tu pedido…' : 'Buscando tu viaje…')

  return (
    <div role="status" className="inline-flex flex-col items-center gap-2">
      <svg viewBox="0 0 160 60" className="w-40 h-16 overflow-visible" aria-hidden="true">
        <line x1="10" y1="46" x2="150" y2="46" stroke="rgba(255,255,255,0.2)" strokeWidth="3" strokeLinecap="round" />
        <motion.line
          x1="10" y1="46" x2="150" y2="46" stroke={color} strokeWidth="3" strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={reduced ? { pathLength: 1 } : { pathLength: [0, 1, 0] }}
          transition={reduced ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
        {variant === 'food' ? (
          <motion.g
            animate={reduced ? { x: 60 } : { x: [10, 120, 10] }}
            transition={reduced ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="0" cy="38" r="6" fill={color} />
            <circle cx="14" cy="38" r="6" fill={color} />
            <rect x="-2" y="24" width="20" height="10" rx="3" fill="#FF2E93" />
            <rect x="4" y="18" width="10" height="8" rx="2" fill="#F5F0FF" />
          </motion.g>
        ) : (
          <motion.g
            animate={reduced ? { x: 70, scale: 1 } : { x: [20, 110], scale: [0.8, 1.1] }}
            transition={reduced ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M0 40 L18 28 L30 28 L36 40 Z" fill={color} />
            <rect x="4" y="34" width="26" height="6" rx="2" fill="#FF2E93" />
            <circle cx="10" cy="40" r="4" fill="#F5F0FF" />
            <circle cx="26" cy="40" r="4" fill="#F5F0FF" />
          </motion.g>
        )}
      </svg>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="text-sm text-vice-muted">{text}</span>
    </div>
  )
}
