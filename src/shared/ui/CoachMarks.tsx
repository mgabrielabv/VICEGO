import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useState } from 'react'
import { Button } from './Button'
import { OverlayPortal } from './OverlayPortal'

export type CoachStep = { selector: string; title: string; body: string }

type Props = { steps: CoachStep[]; open: boolean; onClose: () => void }

export function CoachMarks({ steps, open, onClose }: Props) {
  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const step = steps[index]

  useEffect(() => { if (open) setIndex(0) }, [open])

  useLayoutEffect(() => {
    if (!open || !step) return
    const el = document.querySelector(step.selector)
    if (el) setRect(el.getBoundingClientRect())
    else setRect(null)
  }, [open, step, index])

  if (!open || !step) return null
  const next = () => (index < steps.length - 1 ? setIndex(index + 1) : onClose())

  return (
    <OverlayPortal>
      <AnimatePresence>
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60" onClick={onClose} />
          {rect && (
            <motion.div
              className="pointer-events-none absolute rounded-card border-2 border-app-accent shadow-accent"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, top: rect.top - 8, left: rect.left - 8, width: rect.width + 16, height: rect.height + 16 }}
            />
          )}
          <motion.div
            className="absolute left-1/2 -translate-x-1/2 bottom-24 md:bottom-auto md:top-1/2 md:-translate-y-1/2 w-[min(92vw,360px)] rounded-card border border-app-border-strong bg-app-surface p-5 shadow-elevated space-y-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 className="font-display text-lg text-app-text">{step.title}</h3>
            <p className="text-sm text-app-muted">{step.body}</p>
            <div className="flex justify-between items-center pt-2">
              <button type="button" className="text-sm text-app-muted hover:text-app-text transition-colors" onClick={onClose}>
                Saltar
              </button>
              <Button size="sm" onClick={next}>{index < steps.length - 1 ? 'Siguiente' : 'Listo'}</Button>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    </OverlayPortal>
  )
}
