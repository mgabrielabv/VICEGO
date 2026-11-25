import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Home, Search, ShoppingBag, ShoppingCart, User } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BrandLogo } from '../../shared/brand'
import { useCartStore } from '../../features/vicego/cartStore'
import { useMediaQuery } from '../../shared/hooks/useMediaQuery'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { cn } from '../../shared/lib/cn'
import { useAppStore } from '../../shared/stores/appStore'
import { useAppSwitch } from '../switch/useAppSwitch'
import { LiveActivityPill } from './LiveActivityPill'
import { useTrackRoute } from './useTrackRoute'

export function GoShell() {
  useTrackRoute('go')
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const { sidebarCollapsed, toggleSidebar } = useAppStore()
  const { switchTo } = useAppSwitch()
  const cartCount = useCartStore((s) => s.lines.reduce((a, l) => a + l.qty, 0))

  const nav = [
    { key: 'home', to: '/go', icon: Home, label: t('nav.home'), end: true },
    { key: 'search', to: '/go/search', icon: Search, label: t('nav.search'), end: true },
    { key: 'cart', to: '/go/cart', icon: ShoppingCart, label: 'Carrito', end: true, badge: cartCount },
    { key: 'orders', to: '/go/orders', icon: ShoppingBag, label: t('nav.orders'), end: true },
    { key: 'profile', to: '/profile', icon: User, label: t('nav.profile'), end: false },
  ] as const

  const sidebarW = sidebarCollapsed ? 72 : 256

  return (
    <div
      data-app="go"
      className="min-h-screen"
      style={{
        ['--accent' as string]: '#FF8A3D',
        ['--accent-alt' as string]: '#FF2E93',
        ['--glow' as string]: '#FF8A3D',
        ['--app-bg' as string]: 'linear-gradient(180deg, #2B0A4A 0%, #4a103a 30%, #7a2a2a 65%, #FF8A3D 120%)',
      }}
    >
      <div className="fixed inset-0 -z-10" style={{ background: 'radial-gradient(1200px 500px at 10% -10%, rgba(255,138,61,0.18), transparent 60%), linear-gradient(180deg, #2B0A4A 0%, #3b1038 35%, #1a0c22 100%)' }} aria-hidden="true" />

      <motion.aside
        className="hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 z-20 overflow-visible bg-gradient-to-b from-[#2B0A4A] to-[#0B0614] border-r backdrop-blur-md"
        animate={{ width: sidebarW }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 30 }}
        style={{ width: sidebarW, borderRightColor: 'rgba(255,255,255,0.08)', boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.04), 8px 0 24px -16px #FF8A3D' }}
      >
        <div className={cn('flex items-center min-h-[64px]', sidebarCollapsed ? 'justify-center px-2 pt-5 pb-3' : 'justify-between px-5 pt-5 pb-4')}>
          {!sidebarCollapsed && <BrandLogo variant="go" size={104} animated={false} />}
          <button type="button" onClick={toggleSidebar} aria-expanded={!sidebarCollapsed} aria-label={sidebarCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'} className="shrink-0 p-2 rounded-input text-vice-muted hover:text-vice-text hover:bg-white/5 transition-colors">
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
        {!sidebarCollapsed && (
          <div className="px-5 pb-3">
            <button type="button" onClick={() => switchTo({ to: 'rides' })} className="w-full text-left text-xs px-3 py-2 rounded-input bg-vice-cyan/10 text-vice-cyan border border-vice-cyan/30 hover:bg-vice-cyan/15">
              Ir a ViceRides
            </button>
          </div>
        )}
        <nav className={cn('flex flex-col gap-1 mt-1', sidebarCollapsed ? 'px-2' : 'px-3')}>
          {nav.map((item) => (
            <NavLink key={item.key} to={item.to} end={item.end} title={sidebarCollapsed ? item.label : undefined} className={({ isActive }) => cn('group relative flex items-center gap-3 rounded-input text-sm transition-colors', sidebarCollapsed ? 'justify-center p-2.5' : 'px-3 py-2.5', isActive ? 'bg-white/12 text-vice-text shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_0_18px_rgba(255,138,61,0.25)]' : 'text-vice-muted hover:text-vice-text/90 hover:bg-white/[0.04]')}>
              <span className="relative inline-flex">
                <item.icon size={18} aria-hidden="true" />
                {'badge' in item && item.badge > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-vice-orange text-[10px] leading-4 text-[#1a1025] text-center font-semibold">
                    {item.badge}
                  </span>
                )}
              </span>
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </motion.aside>

      <motion.div className="flex flex-col min-h-screen" animate={{ marginLeft: isDesktop ? sidebarW : 0 }} transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 30 }}>
        <header className="sticky top-0 z-30 glass border-b border-white/10 px-4 py-3 flex items-center justify-between md:justify-end">
          <div className="md:hidden flex items-center gap-2"><BrandLogo variant="go" size={92} animated={false} /></div>
          <button type="button" onClick={() => switchTo({ to: 'rides' })} className="md:hidden text-xs px-3 py-1.5 rounded-chip bg-vice-cyan/10 text-vice-cyan border border-vice-cyan/30">ViceRides</button>
          <div className="hidden md:block">
            {sidebarCollapsed && <button type="button" onClick={() => switchTo({ to: 'rides' })} className="text-xs px-3 py-1.5 rounded-chip bg-vice-cyan/10 text-vice-cyan border border-vice-cyan/30">Ir a ViceRides</button>}
          </div>
        </header>

        <main className="flex-1 pb-24 md:pb-6"><Outlet /></main>

        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 glass border-t border-white/10 grid grid-cols-5" aria-label="Principal ViceGO">
          {nav.map((item) => (
            <NavLink key={item.key} to={item.to} end={item.end} className={({ isActive }) => cn('relative flex flex-col items-center gap-1 py-2 text-[11px] transition-colors', isActive ? 'text-vice-orange' : 'text-vice-muted hover:text-vice-text/80')}>
              <span className="relative inline-flex">
                <item.icon size={20} aria-hidden="true" />
                {'badge' in item && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-vice-orange text-[10px] leading-4 text-[#1a1025] text-center font-semibold">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="truncate max-w-full px-1">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </motion.div>
      <LiveActivityPill app="go" />
    </div>
  )
}
