import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { applyAppMeta } from '../../shared/lib/motion'
import { useAppStore, type Product } from '../../shared/stores/appStore'
import { ProductMark } from '../shells/ProductMark'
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
    requestAnimationFrame(() => mainRef.current?.focus())
  }, [])

  useEffect(() => {
    document.body.style.pointerEvents = phase === 'idle' ? '' : 'none'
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
          const oscillator = ctx.createOscillator()
          const gain = ctx.createGain()
          oscillator.type = 'sine'
          oscillator.frequency.setValueAtTime(220, ctx.currentTime)
          oscillator.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.12)
          gain.gain.setValueAtTime(0.03, ctx.currentTime)
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12)
          oscillator.connect(gain)
          gain.connect(ctx.destination)
          oscillator.start()
          oscillator.stop(ctx.currentTime + 0.13)
        } catch {
          /* ignore */
        }
      }

      setLiveMessage(`Abriendo ${to === 'go' ? 'ViceGO' : 'ViceRides'}`)

      if (reduced) {
        setLastProduct(to)
        navigate(dest)
        setPhase('enter')
        setTimeout(finish, 200)
        return
      }

      setPhase('exit')
      setTimeout(() => setPhase('switcher'), 350)
      setTimeout(() => {
        setLastProduct(to)
        navigate(dest)
        setPhase('enter')
      }, 600)
      setTimeout(finish, isRepeat ? 1000 : 1400)
    },
    [currentApp, finish, navigate, reduced, setLastProduct],
  )

  const ctx = useMemo(() => ({ switchTo, isSwitching: phase !== 'idle' }), [switchTo, phase])
  const enterDuration = reduced ? 0.2 : repeatShort ? 0.4 : 0.8
  const overlayApp = phase === 'exit' ? fromApp : toApp

  return (
    <AppSwitchContext.Provider value={ctx}>
      <div ref={mainRef} tabIndex={-1} className="outline-none" aria-hidden={phase !== 'idle' ? true : undefined}>
        {children}
      </div>

      <div className="sr-only" aria-live="polite">
        {liveMessage}
      </div>

      <AnimatePresence>
        {phase !== 'idle' && (
          <motion.div
            data-app={overlayApp}
            data-rides-dark={overlayApp === 'rides' ? 'true' : undefined}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-app-bg text-app-text"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.12 : 0.24 }}
            style={{ pointerEvents: 'auto' }}
            aria-hidden="true"
          >
            {phase === 'exit' && !reduced && (
              <motion.div
                className="rounded-card bg-app-surface p-8 shadow-elevated"
                initial={{ scale: 1, opacity: 1 }}
                animate={{ scale: 0.94, opacity: 0.7 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductMark variant={fromApp} />
              </motion.div>
            )}

            {phase === 'switcher' && !reduced && (
              <div className="flex items-center gap-4">
                <motion.div
                  className="rounded-card bg-app-surface/80 px-5 py-4 opacity-60 shadow-card"
                  initial={{ x: 0, scale: 1 }}
                  animate={{ x: -24, scale: 0.92 }}
                  transition={{ duration: 0.25 }}
                >
                  <ProductMark variant={fromApp} compact />
                </motion.div>
                <motion.div
                  className="rounded-card bg-app-surface px-6 py-5 shadow-elevated"
                  initial={{ x: 24, scale: 0.92, opacity: 0.5 }}
                  animate={{ x: 0, scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                >
                  <ProductMark variant={toApp} />
                </motion.div>
              </div>
            )}

            {phase === 'enter' && (
              <motion.div
                className="flex flex-col items-center gap-5"
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: enterDuration, ease: [0.22, 1, 0.36, 1] }}
              >
                {!reduced && <ProductMark variant={toApp} />}
                <span className="h-px w-16 bg-app-accent/60" />
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </AppSwitchContext.Provider>
  )
}
