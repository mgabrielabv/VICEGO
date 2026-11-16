import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { cn } from '../lib/cn'

type Props = {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  className?: string
}

export function Sheet({ open, onClose, title, children, className }: Props) {
  const desktop = useMediaQuery('(min-width: 768px)')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/60 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn(
              'fixed z-50 glass bg-vice-bg/90 border border-white/10',
              desktop
                ? 'top-0 right-0 h-full w-[420px] rounded-l-sheet'
                : 'bottom-0 left-0 right-0 rounded-t-sheet max-h-[85vh]',
              className,
            )}
            initial={desktop ? { x: 420 } : { y: '100%' }}
            animate={desktop ? { x: 0 } : { y: 0 }}
            exit={desktop ? { x: 420 } : { y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <h2 className="font-display text-lg text-vice-text">{title}</h2>
              <button onClick={onClose} aria-label="Cerrar" className="p-2 rounded-chip hover:bg-white/10">
                <X size={18} />
              </button>
            </div>
            <div className="p-4 overflow-auto max-h-[calc(85vh-64px)] md:max-h-[calc(100vh-64px)]">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
