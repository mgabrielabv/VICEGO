import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../../shared/brand'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { cn } from '../../shared/lib/cn'
import { appMeta, applyAppMeta } from '../../shared/lib/motion'
import { useAppStore, type Product } from '../../shared/stores/appStore'
import { AppSwitchContext, type SwitchRequest } from './AppSwitchContext'

type Phase = 'idle' | 'exit' | 'switcher' | 'enter'

function productFromPath(pathname: string): Product | null {
  if (pathname.startsWith('/go')) return 'go'
  if (pathname.startsWith('/rides')) return 'rides'
  return null
}

export function AppSwitchTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  const navigate = useNavigate()
  const location = useLocation()
  const mainRef = useRef<HTMLDivElement>(null)
  const { setLastProduct, setLastRoute } = useAppStore()

  const [phase, setPhase] = useState<Phase>('idle')
  const [fromApp, setFromApp] = useState<Product>('go')
  const [toApp, setToApp] = useState<Product>('rides')
  const [repeatShort, setRepeatShort] = useState(false)
  const lastSwitchAt = useRef(0)
  const [liveMessage, setLiveMessage] = useState('')

  const currentApp = productFromPath(location.pathname)

  useEffect(() => {
    if (currentApp) {
      applyAppMeta(currentApp)
      setLastRoute(currentApp, location.pathname + location.search)
    }
  }, [currentApp, location.pathname, location.search, setLastRoute])

  const finish = useCallback(() => {
    setPhase('idle')
    setLiveMessage('')
    // move focus to main container for accessibility
    requestAnimationFrame(() => {
      mainRef.current?.focus()
    })
  }, [])

  useEffect(() => {
    if (phase !== 'idle') {
      document.body.style.pointerEvents = 'none'
    } else {
      document.body.style.pointerEvents = ''
    }
    return () => {
      document.body.style.pointerEvents = ''
    }
  }, [phase])

  const switchTo = useCallback(
    ({ to, targetPath: explicitTarget }: SwitchRequest) => {
      const from = currentApp ?? useAppStore.getState().lastProduct
      if (to === from && !explicitTarget) return
      const dest = explicitTarget ?? useAppStore.getState().lastRoute[to] ?? (to === 'go' ? '/go' : '/rides')
      const now = Date.now()
      const isRepeat = now - lastSwitchAt.current < 60_000
      lastSwitchAt.current = now
      setRepeatShort(isRepeat)
      setFromApp(from)
      setToApp(to)

      // D: haptics/sound (off by default)
      const { hapticsEnabled: hOn, soundEnabled: sOn } = useAppStore.getState()
      if (hOn && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(15)
        } catch {
          /* ignore */
        }
      }
      if (sOn && typeof AudioContext !== 'undefined') {
        try {
          const ctx = new AudioContext()
          const o = ctx.createOscillator()
          const g = ctx.createGain()
          o.type = 'sine'
          o.frequency.setValueAtTime(220, ctx.currentTime)
          o.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.12)
          g.gain.setValueAtTime(0.03, ctx.currentTime)
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12)
          o.connect(g)
          g.connect(ctx.destination)
          o.start()
          o.stop(ctx.currentTime + 0.13)
        } catch {
          /* ignore */
        }
      }

      setLiveMessage(`Abriendo ${to === 'go' ? 'ViceGO' : 'ViceRides'}`)

      if (reduced) {
        setLastProduct(to)
        navigate(dest)
        // brief crossfade state
        setPhase('enter')
        setTimeout(() => finish(), 200)
        return
      }

      // sequence
      setPhase('exit')
      setTimeout(() => setPhase('switcher'), 350)
      setTimeout(() => {
        setLastProduct(to)
        navigate(dest)
        setPhase('enter')
      }, 600)
      const enterDur = isRepeat ? 1000 : 1400
      setTimeout(() => finish(), enterDur)
    },
    [currentApp, finish, navigate, reduced, setLastProduct],
  )

  const ctx = useMemo(() => ({ switchTo, isSwitching: phase !== 'idle' }), [switchTo, phase])
  const dir = fromApp === 'go' && toApp === 'rides' ? 1 : -1
  const enterTotal = reduced ? 0.2 : repeatShort ? 0.4 : 0.8

  return (
    <AppSwitchContext.Provider value={ctx}>
      <div
        ref={mainRef}
        tabIndex={-1}
        className="outline-none"
        aria-hidden={phase !== 'idle' ? true : undefined}
      >
        {children}
      </div>

      <div className="sr-only" aria-live="polite">
        {liveMessage}
      </div>

      <AnimatePresence>
        {phase !== 'idle' && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ pointerEvents: 'auto' }}
          >
            {/* backdrop */}
            <motion.div className="absolute inset-0 bg-black/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />

            {/* EXIT: shrinking current app card */}
            {phase === 'exit' && !reduced && (
              <motion.div
                className={cn('relative w-[86%] max-w-sm aspect-[9/16] rounded-[28px] shadow-2xl overflow-hidden border border-white/10', fromApp === 'go' ? 'bg-gradient-to-b from-[#2B0A4A] via-[#FF2E93] to-[#FF8A3D]' : 'bg-gradient-to-b from-[#061226] via-[#0b1b3a] to-[#1a0f3d]')}
                initial={{ scale: 1, y: 0, borderRadius: 0, x: 0 }}
                animate={{ scale: 0.86, y: -30, borderRadius: 28, x: dir * -20 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <BrandLogo variant={fromApp} size={180} animated={false} />
                </div>
              </motion.div>
            )}

            {/* SWITCHER: side by side */}
            {phase === 'switcher' && !reduced && (
              <div className="relative w-full max-w-md h-[60vh] flex items-center justify-center">
                <motion.div
                  className={cn('absolute w-[38%] aspect-[9/16] rounded-[24px] overflow-hidden border border-white/10 opacity-70', fromApp === 'go' ? 'bg-gradient-to-b from-[#2B0A4A] via-[#FF2E93] to-[#FF8A3D]' : 'bg-gradient-to-b from-[#061226] via-[#0b1b3a] to-[#1a0f3d]')}
                  initial={{ x: 0, scale: 0.86 }}
                  animate={{ x: dir * -90, scale: 0.7 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="absolute inset-0 flex items-center justify-center scale-75">
                    <BrandLogo variant={fromApp} size={140} animated={false} />
                  </div>
                </motion.div>
                <motion.div
                  className={cn('absolute w-[44%] aspect-[9/16] rounded-[26px] overflow-hidden border border-white/20 shadow-glow', toApp === 'go' ? 'bg-gradient-to-b from-[#2B0A4A] via-[#FF2E93] to-[#FF8A3D]' : 'bg-gradient-to-b from-[#061226] via-[#0b1b3a] to-[#1a0f3d]')}
                  initial={{ x: dir * 90, scale: 0.7, opacity: 0.7 }}
                  animate={{ x: 0, scale: 0.9, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  style={{ ['--glow' as string]: appMeta[toApp].accent }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BrandLogo variant={toApp} size={160} animated={false} />
                  </div>
                </motion.div>
              </div>
            )}

            {/* ENTER: grow to full + mini-splash */}
            {phase === 'enter' && (
              <motion.div
                className={cn('relative overflow-hidden flex items-center justify-center', toApp === 'go' ? 'bg-gradient-to-b from-[#2B0A4A] via-[#FF2E93] to-[#FF8A3D]' : 'bg-gradient-to-b from-[#061226] via-[#102a54] to-[#1a0f3d]')}
                initial={reduced ? { opacity: 0 } : { scale: 0.86, borderRadius: 28, width: '70%', height: '70%' }}
                animate={reduced ? { opacity: 1 } : { scale: 1, borderRadius: 0, width: '100%', height: '100%' }}
                transition={{ duration: reduced ? 0.2 : enterTotal, ease: [0.22, 1, 0.36, 1] }}
              >
                {!reduced && (
                  <div className="flex flex-col items-center gap-4">
                    <BrandLogo variant={toApp} size={240} animated />
                    <p className="font-display text-vice-text/90" style={{ color: '#FFE9F5' }}>
                      {toApp === 'go' ? 'ViceGO' : 'ViceRides'}
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </AppSwitchContext.Provider>
  )
}
