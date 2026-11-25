import { motion, useAnimation } from 'framer-motion'
import { useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

type Props = {
  variant: 'go' | 'rides'
  animated?: boolean
  interactive?: boolean
  size?: number
  className?: string
  showGuides?: boolean
}

const tips = {
  go: {
    pin: 'Elige tu dirección y pide tu comida',
    sun: 'Todo el día, toda la noche',
  },
  rides: {
    road: 'Pide tu viaje en segundos',
    sun: 'Todo el día, toda la noche',
  },
} as const

export function BrandLogo({ variant, animated = true, interactive = false, size = 240, className, showGuides = false }: Props) {
  const reduced = useReducedMotion()
  const shouldAnimate = animated && !reduced
  const [tip, setTip] = useState<string | null>(null)
  const [offsetX, setOffsetX] = useState(0)
  const measureRef = useRef<SVGGElement>(null)
  const wordmarkControls = useAnimation()
  const fillControls = useAnimation()
  const sunControls = useAnimation()

  const label = variant === 'go' ? 'ViceGO' : 'ViceRides'
  const stroke = variant === 'go' ? '#FF2E93' : '#00E5FF'
  const accent = variant === 'go' ? '#FF8A3D' : '#FF2E93'
  const fill = '#FFE9F5'

  useLayoutEffect(() => {
    const el = measureRef.current
    if (!el) return
    try {
      const b = el.getBBox()
      const cx = b.x + b.width / 2
      setOffsetX(240 - cx)
    } catch {
      // jsdom may not implement getBBox; keep default centering offset
      setOffsetX(0)
    }
  }, [variant])

  useLayoutEffect(() => {
    let cancelled = false
    async function run() {
      if (!shouldAnimate) {
        sunControls.set({ y: 0, opacity: 1 })
        wordmarkControls.set({ strokeDashoffset: 0, strokeDasharray: 'none', opacity: 1 })
        fillControls.set({ opacity: 1, filter: `url(#glow-final-${variant})` })
        return
      }
      sunControls.set({ y: 36, opacity: 0.15 })
      wordmarkControls.set({ strokeDashoffset: 1, strokeDasharray: 1, opacity: 1 })
      fillControls.set({ opacity: 0 })
      // 1) dibuja trazo
      await wordmarkControls.start({ strokeDashoffset: 0, transition: { duration: 1.2, ease: 'easeInOut' } })
      if (cancelled) return
      // 2) quitar dasharray y fade-in relleno
      wordmarkControls.set({ strokeDasharray: 'none' })
      await fillControls.start({ opacity: 1, transition: { duration: 0.3 } })
      if (cancelled) return
      // 3) encendido neón (2 parpadeos)
      await fillControls.start({
        opacity: [1, 0.2, 1, 0.3, 1],
        transition: { duration: 0.55, times: [0, 0.25, 0.5, 0.75, 1] },
      })
      if (cancelled) return
      // 4) sol sube
      await sunControls.start({ y: 0, opacity: 1, transition: { duration: 0.8, ease: 'easeOut' } })
      if (cancelled) return
      fillControls.set({ opacity: 1, filter: `url(#glow-final-${variant})` })
      wordmarkControls.set({ opacity: 1 })
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [shouldAnimate, variant, sunControls, wordmarkControls, fillControls])

  return (
    <div className={cn('relative inline-flex flex-col items-center', className)} style={{ width: size }}>
      <motion.svg
        viewBox="0 0 480 160"
        role="img"
        aria-label={label}
        className="w-full h-auto"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <linearGradient id={`sun-grad-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFD23F" />
            <stop offset="55%" stopColor="#FF8A3D" />
            <stop offset="100%" stopColor="#FF2E93" />
          </linearGradient>
          <mask id={`sun-stripes-${variant}`}>
            <rect x="0" y="0" width="480" height="160" fill="white" />
            {/* 4 horizontal transparent stripes in lower half of sun */}
            <rect x="120" y="104" width="240" height="4" fill="black" />
            <rect x="130" y="112" width="220" height="4" fill="black" />
            <rect x="145" y="120" width="190" height="4" fill="black" />
            <rect x="165" y="128" width="150" height="3" fill="black" />
          </mask>
          <filter id={`glow-blur-${variant}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`glow-final-${variant}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.9 0" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {showGuides && (
          <g opacity="0.5">
            <line x1="240" y1="0" x2="240" y2="160" stroke="#00E5FF" strokeWidth="1" />
            <line x1="0" y1="80" x2="480" y2="80" stroke="#00E5FF" strokeWidth="1" />
          </g>
        )}

        {/* Sun behind text */}
        <motion.g
          animate={sunControls}
          onClick={interactive ? () => setTip(tips[variant].sun) : undefined}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
        >
          <path
            d="M150 100 A90 90 0 0 1 330 100 Z"
            fill={`url(#sun-grad-${variant})`}
            mask={`url(#sun-stripes-${variant})`}
          />
        </motion.g>

        {/* Wordmark group measured and centered to x=240 */}
        <g transform={`translate(${offsetX},0)`}>
          <g ref={measureRef}>
            {variant === 'go' ? (
              <g>
                {/* left palm */}
                <g transform="translate(78,58)">
                  <path d="M18 42 C10 24, 0 16, -8 10 M18 42 C14 22, 14 10, 10 0 M18 42 C24 22, 30 12, 40 6" fill="#0B0614" stroke="#00E5FF" strokeWidth="1.2" opacity="0.9" />
                  <path d="M18 42 L18 52" stroke="#0B0614" strokeWidth="3" />
                </g>
                {/* "ViceG" text */}
                <motion.text
                  x="110"
                  y="108"
                  fontFamily="Audiowide, sans-serif"
                  fontSize="64"
                  fontStyle="normal"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  animate={wordmarkControls}
                  style={{ paintOrder: 'stroke fill' }}
                  filter={`url(#glow-blur-${variant})`}
                >
                  ViceG
                </motion.text>
                <motion.text
                  x="110"
                  y="108"
                  fontFamily="Audiowide, sans-serif"
                  fontSize="64"
                  fill={fill}
                  stroke="none"
                  animate={fillControls}
                  style={{ paintOrder: 'stroke fill' }}
                >
                  ViceG
                </motion.text>
                {/* Pin O integrated */}
                <g
                  transform="translate(332,72)"
                  onClick={interactive ? () => setTip(tips.go.pin) : undefined}
                  style={{ cursor: interactive ? 'pointer' : 'default' }}
                >
                  <motion.path
                    d="M0 -26 C13 -26 22 -15 22 -2 C22 14 0 30 0 30 C0 30 -22 14 -22 -2 C-22 -15 -13 -26 0 -26 Z"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.5"
                    pathLength={1}
                    animate={wordmarkControls}
                    filter={`url(#glow-blur-${variant})`}
                  />
                  <motion.path
                    d="M0 -26 C13 -26 22 -15 22 -2 C22 14 0 30 0 30 C0 30 -22 14 -22 -2 C-22 -15 -13 -26 0 -26 Z"
                    fill={fill}
                    stroke="none"
                    animate={fillControls}
                  />
                  <motion.circle cx="0" cy="-2" r="8" fill="none" stroke={accent} strokeWidth="2.5" animate={fillControls} />
                </g>
                {/* right palm smaller, symmetric */}
                <g transform="translate(382,66) scale(0.7)">
                  <path d="M18 42 C10 24, 0 16, -8 10 M18 42 C14 22, 14 10, 10 0 M18 42 C24 22, 30 12, 40 6" fill="#0B0614" stroke="#00E5FF" strokeWidth="1.4" opacity="0.85" />
                  <path d="M18 42 L18 50" stroke="#0B0614" strokeWidth="3" />
                </g>
              </g>
            ) : (
              <g>
                {/* left palm */}
                <g transform="translate(70,58) scale(0.9)">
                  <path d="M18 42 C10 24, 0 16, -8 10 M18 42 C14 22, 14 10, 10 0 M18 42 C24 22, 30 12, 40 6" fill="#0B0614" stroke="#00E5FF" strokeWidth="1.3" opacity="0.9" />
                  <path d="M18 42 L18 52" stroke="#0B0614" strokeWidth="3" />
                </g>
                {/* speed lines */}
                <g stroke={stroke} strokeWidth="2.5" opacity="0.8">
                  <line x1="95" y1="72" x2="118" y2="72" />
                  <line x1="90" y1="82" x2="114" y2="82" />
                  <line x1="97" y1="92" x2="116" y2="92" />
                </g>
                {/* R with road */}
                <g onClick={interactive ? () => setTip(tips.rides.road) : undefined} style={{ cursor: interactive ? 'pointer' : 'default' }}>
                  <motion.path
                    d="M130 110 L130 54 L160 54 C178 54 178 80 160 80 L130 80 L170 110"
                    fill="none"
                    stroke={stroke}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    animate={wordmarkControls}
                    filter={`url(#glow-blur-${variant})`}
                  />
                  <motion.path
                    d="M138 110 L138 60 L158 60 C170 60 170 74 158 74 L138 74"
                    fill="none"
                    stroke={accent}
                    strokeWidth="1.5"
                    opacity="0.5"
                    animate={fillControls}
                  />
                </g>
                {/* "ides" italic */}
                <motion.text
                  x="175"
                  y="108"
                  fontFamily="Audiowide, sans-serif"
                  fontSize="58"
                  fontStyle="italic"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  animate={wordmarkControls}
                  filter={`url(#glow-blur-${variant})`}
                >
                  ides
                </motion.text>
                <motion.text
                  x="175"
                  y="108"
                  fontFamily="Audiowide, sans-serif"
                  fontSize="58"
                  fontStyle="italic"
                  fill={fill}
                  stroke="none"
                  animate={fillControls}
                >
                  ides
                </motion.text>
                {/* right palm smaller, symmetric */}
                <g transform="translate(400,66) scale(0.7)">
                  <path d="M18 42 C10 24, 0 16, -8 10 M18 42 C14 22, 14 10, 10 0 M18 42 C24 22, 30 12, 40 6" fill="#0B0614" stroke="#00E5FF" strokeWidth="1.4" opacity="0.85" />
                  <path d="M18 42 L18 50" stroke="#0B0614" strokeWidth="3" />
                </g>
              </g>
            )}
          </g>
        </g>
      </motion.svg>

      {interactive && <p className="text-xs text-vice-muted mt-1">Toca partes del logo</p>}
      {tip && (
        <button
          type="button"
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 translate-y-full glass rounded-chip px-3 py-2 text-xs text-vice-text shadow-glow max-w-[240px] z-10"
          style={{ ['--glow' as string]: stroke }}
          onClick={() => setTip(null)}
        >
          {tip}
        </button>
      )}
    </div>
  )
}
