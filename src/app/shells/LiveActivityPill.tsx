import { motion } from 'framer-motion'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { useAppStore } from '../../shared/stores/appStore'
import { GoTrackingIcon, RidesRouteIcon } from '../../shared/ui'
import { useAppSwitch } from '../switch/useAppSwitch'

export function LiveActivityPill({ app }: { app: 'go' | 'rides' }) {
  const live = useAppStore((s) => s.liveActivity)
  const reduced = useReducedMotion()
  const { switchTo } = useAppSwitch()

  if (!live || live.app === app) return null

  const TargetIcon = live.app === 'go' ? GoTrackingIcon : RidesRouteIcon

  return (
    <motion.button
      type="button"
      data-app={live.app}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.24 }}
      className="fixed bottom-24 left-1/2 z-40 flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-chip border border-app-border-strong bg-app-surface px-4 py-2.5 text-sm text-app-text shadow-elevated md:bottom-7"
      onClick={() => switchTo({ to: live.app, targetPath: live.to })}
      aria-label={`${live.message}. Toca para abrir ${live.app === 'go' ? 'ViceGO' : 'ViceRides'}`}
    >
      <span className="grid h-7 w-7 place-items-center rounded-full bg-app-accent/12 text-app-accent">
        <TargetIcon size={16} />
      </span>
      <span className="truncate">{live.message}</span>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-app-success" aria-hidden="true" />
    </motion.button>
  )
}
