import { useLayoutEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * Renders overlays outside the animated route container. Fixed elements inside
 * a transformed page are trapped in its stacking context, which made the bottom
 * navigation paint over sheets and toasts.
 */
export function OverlayPortal({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null)

  useLayoutEffect(() => {
    const preferred =
      document.getElementById('vice-overlay-root') ??
      document.querySelector<HTMLElement>('[data-app]') ??
      document.body
    setTarget(preferred)
  }, [])

  if (!target) return null
  return createPortal(children, target)
}
