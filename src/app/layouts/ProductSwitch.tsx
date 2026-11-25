import { motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { useAppStore, type Product } from '../../shared/stores/appStore'
import { useAppSwitch } from '../switch/useAppSwitch'

export function ProductSwitch() {
  const location = useLocation()
  const { lastProduct } = useAppStore()
  const { switchTo } = useAppSwitch()
  const active: Product = location.pathname.startsWith('/rides') ? 'rides' : location.pathname.startsWith('/go') ? 'go' : lastProduct

  const set = (p: Product) => {
    if (p === active) return
    switchTo({ to: p })
  }

  const accent = active === 'go' ? '#FF8A3D' : '#00E5FF'

  return (
    <div className="relative inline-flex p-1 rounded-chip bg-white/5 border border-white/10" role="tablist" aria-label="Producto">
      {(['go', 'rides'] as Product[]).map((p) => (
        <button
          key={p}
          role="tab"
          aria-selected={active === p}
          onClick={() => set(p)}
          className="relative px-4 py-1.5 text-sm font-semibold rounded-chip inline-flex items-center justify-center text-center min-w-[96px]"
          style={{ color: active === p ? '#0B0614' : 'var(--vice-text)' }}
        >
          {active === p && (
            <motion.span
              layoutId="product-pill"
              className="absolute inset-0 rounded-chip"
              style={{ background: accent }}
              transition={{ type: 'spring', stiffness: 400, damping: 30, duration: 0.3 }}
            />
          )}
          <span className="relative z-10">{p === 'go' ? 'ViceGO' : 'ViceRides'}</span>
        </button>
      ))}
    </div>
  )
}
