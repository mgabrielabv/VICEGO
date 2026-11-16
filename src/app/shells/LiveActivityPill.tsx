import { motion } from 'framer-motion'
import { useAppStore } from '../../shared/stores/appStore'
import { useAppSwitch } from '../switch/useAppSwitch'

export function LiveActivityPill({ app }: { app: 'go' | 'rides' }) {
  const live = useAppStore((s) => s.liveActivity)
  const { switchTo } = useAppSwitch()
  if (!live) return null
  // show pill for activity in the OTHER app
  if (live.app === app) return null
  return (
    <motion.button
      type="button"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-40 glass rounded-chip px-4 py-2.5 text-sm text-vice-text border border-white/15 shadow-glow flex items-center gap-2 max-w-[92vw]"
      style={{ ['--glow' as string]: live.app === 'go' ? '#FF8A3D' : '#00E5FF' }}
      onClick={() => switchTo({ to: live.app, targetPath: live.to })}
      aria-label={`${live.message}. Toca para abrir ${live.app === 'go' ? 'ViceGO' : 'ViceRides'}`}
    >
      <span className="inline-block w-2 h-2 rounded-full bg-vice-success animate-pulse" aria-hidden="true" />
      <span className="truncate">{live.message}</span>
    </motion.button>
  )
}
