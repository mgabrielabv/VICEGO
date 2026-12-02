import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '../lib/cn'
import { OverlayPortal } from './OverlayPortal'

export type ToastItem = { id: string; message: string; tone?: 'info' | 'success' | 'error' }

const tones = {
  info: { icon: Info, className: 'text-app-accent-2' },
  success: { icon: CheckCircle2, className: 'text-app-success' },
  error: { icon: XCircle, className: 'text-app-danger' },
} as const

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
}) {
  return (
    <OverlayPortal>
      <div
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[min(92vw,420px)]"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const tone = tones[t.tone ?? 'info']
            const Icon = tone.icon
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3 rounded-card bg-app-surface px-4 py-3 text-sm text-app-text shadow-elevated dark:border dark:border-app-border-strong"
                role="status"
              >
                <Icon size={17} className={cn('shrink-0', tone.className)} aria-hidden="true" />
                <span className="flex-1">{t.message}</span>
                <button
                  type="button"
                  onClick={() => onDismiss(t.id)}
                  aria-label="Cerrar aviso"
                  className="p-1 rounded-input text-app-muted hover:text-app-text"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </OverlayPortal>
  )
}
