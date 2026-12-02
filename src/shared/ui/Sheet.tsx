import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { OverlayPortal } from './OverlayPortal'

type Props = {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  className?: string
}

export function Sheet({ open, onClose, title, children, className }: Props) {
  const desktop = useMediaQuery('(min-width: 768px)')
  const reduced = useReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    panelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [open, onClose])

  const offset = desktop ? 420 : 48

  return (
    <OverlayPortal>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              onClick={onClose}
              aria-hidden="true"
            />
            <motion.div
              ref={panelRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              className={cn(
                'fixed z-50 bg-app-surface border border-app-border shadow-elevated outline-none',
                desktop
                  ? 'top-0 right-0 h-full w-[420px] max-w-[92vw] rounded-l-sheet'
                  : 'bottom-0 left-0 right-0 rounded-t-sheet max-h-[88vh] pb-[env(safe-area-inset-bottom)]',
                className,
              )}
              initial={reduced ? { opacity: 0 } : desktop ? { x: offset } : { y: '100%' }}
              animate={reduced ? { opacity: 1 } : desktop ? { x: 0 } : { y: 0 }}
              exit={reduced ? { opacity: 0 } : desktop ? { x: offset } : { y: '100%' }}
              transition={reduced ? { duration: 0 } : { type: 'spring', damping: 30, stiffness: 280 }}
            >
              <div className="flex items-center justify-between gap-4 p-4 border-b border-app-border">
                <h2 className="font-display text-lg text-app-text">{title}</h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar"
                  className="p-2 rounded-input text-app-muted hover:text-app-text hover:bg-app-text/[0.06] transition-colors"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto max-h-[calc(88vh-64px)] md:max-h-[calc(100vh-64px)]">
                {children}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </OverlayPortal>
  )
}
