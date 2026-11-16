import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../lib/cn'

export type ToastItem = { id: string; message: string; tone?: 'info' | 'success' | 'error' }

export function ToastViewport({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: string) => void }) {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[min(92vw,420px)]" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            className={cn(
              'glass rounded-card px-4 py-3 text-sm shadow-glow cursor-pointer',
              t.tone === 'success' && '[--glow:var(--vice-success)] border-vice-success/40',
              t.tone === 'error' && '[--glow:var(--vice-danger)] border-vice-danger/40',
              (!t.tone || t.tone === 'info') && '[--glow:var(--vice-cyan)]',
            )}
            onClick={() => onDismiss(t.id)}
            role="status"
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
