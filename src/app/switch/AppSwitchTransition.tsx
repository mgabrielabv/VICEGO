import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { applyAppMeta } from '../../shared/lib/motion'
import { useAppStore, type Product } from '../../shared/stores/appStore'
import { ProductMark } from '../shells/ProductMark'
import { AppSwitchContext, type SwitchRequest } from './AppSwitchContext'

function productFromPath(pathname: string): Product | null {
  if (pathname.startsWith('/go')) return 'go'
  if (pathname.startsWith('/rides')) return 'rides'
  return null
}

function routeBelongsToProduct(pathname: string | undefined, product: Product): pathname is string {
  const prefix = product === 'go' ? '/go' : '/rides'
  return pathname === prefix || pathname?.startsWith(`${prefix}/`) === true
}

function isSharedRoute(pathname: string): boolean {
  return (
    pathname === '/profile' ||
    pathname.startsWith('/profile/') ||
    pathname === '/activity' ||
    pathname === '/notifications'
  )
}

/**
 * Switches between ViceGO and ViceRides. Navigation is immediate and the short
 * overlay never captures pointer events, so the destination stays usable even
 * while the brand wipe plays.
 */
export function AppSwitchTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  const navigate = useNavigate()
  const location = useLocation()
  const mainRef = useRef<HTMLDivElement>(null)
  const timer = useRef<number | null>(null)
  const { setLastProduct, setLastRoute } = useAppStore()

  const [switchingTo, setSwitchingTo] = useState<Product | null>(null)
  const [liveMessage, setLiveMessage] = useState('')

  const currentApp = productFromPath(location.pathname)

  useEffect(() => {
    if (currentApp) {
      applyAppMeta(currentApp)
      const currentPath = location.pathname + location.search
      const state = useAppStore.getState()
      if (state.lastProduct !== currentApp) setLastProduct(currentApp)
      if (state.lastRoute[currentApp] !== currentPath) setLastRoute(currentApp, currentPath)
    }
  }, [currentApp, location.pathname, location.search, setLastProduct, setLastRoute])

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const finish = useCallback(() => {
    clearTimer()
    setSwitchingTo(null)
    setLiveMessage('')
    requestAnimationFrame(() => mainRef.current?.focus())
  }, [clearTimer])

  const switchTo = useCallback(
    ({ to, targetPath: explicitTarget }: SwitchRequest) => {
      const from = currentApp ?? useAppStore.getState().lastProduct
      if (to === from && !explicitTarget) return
      const savedRoute = useAppStore.getState().lastRoute[to]
      const dest =
        explicitTarget ??
        (routeBelongsToProduct(savedRoute, to) ? savedRoute : to === 'go' ? '/go' : '/rides')
      const keepSharedRoute = !explicitTarget && isSharedRoute(location.pathname)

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
      if (!keepSharedRoute) navigate(dest)
      setLastProduct(to)

      if (reduced) {
        finish()
        return
      }

      setSwitchingTo(to)
      clearTimer()
      timer.current = window.setTimeout(finish, 520)
    },
    [clearTimer, currentApp, finish, location.pathname, navigate, reduced, setLastProduct],
  )

  const ctx = useMemo(() => ({ switchTo, isSwitching: switchingTo !== null }), [switchTo, switchingTo])

  return (
    <AppSwitchContext.Provider value={ctx}>
      <div ref={mainRef} tabIndex={-1} className="outline-none">
        {children}
      </div>

      <div className="sr-only" aria-live="polite">
        {liveMessage}
      </div>

      <AnimatePresence>
        {switchingTo && (
          <motion.div
            data-app={switchingTo}
            data-rides-dark={switchingTo === 'rides' ? 'true' : undefined}
            className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-app-bg text-app-text"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            aria-hidden="true"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-app-accent/20 via-transparent to-app-accent-2/20" />
            <motion.div
              className="relative flex flex-col items-center gap-4"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductMark variant={switchingTo} />
              <span className="h-px w-16 bg-app-accent/60" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppSwitchContext.Provider>
  )
}
