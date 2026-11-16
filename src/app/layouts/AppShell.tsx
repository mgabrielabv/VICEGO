import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Home, Search, ShoppingBag, User } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BrandLogo } from '../../shared/brand'
import { useMediaQuery } from '../../shared/hooks/useMediaQuery'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { cn } from '../../shared/lib/cn'
import { useAppStore } from '../../shared/stores/appStore'
import { ProductSwitch } from './ProductSwitch'

export function AppShell() {
  const { t } = useTranslation()
  const location = useLocation()
  const reduced = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const { sidebarCollapsed, toggleSidebar } = useAppStore()
  const inRides = location.pathname.startsWith('/rides')
  const inGo = location.pathname.startsWith('/go')
  const accent = inRides ? 'var(--vice-cyan)' : 'var(--vice-orange)'

  const nav = inGo
    ? [
        { key: 'home', to: '/go', icon: Home, label: t('nav.home'), end: true },
        { key: 'search', to: '/go/search', icon: Search, label: t('nav.search'), end: true },
        { key: 'orders', to: '/go/orders', icon: ShoppingBag, label: t('nav.orders'), end: true },
        { key: 'profile', to: '/profile', icon: User, label: t('nav.profile'), end: false },
      ]
    : [
        { key: 'home', to: '/rides', icon: Home, label: t('nav.home'), end: true },
        { key: 'search', to: '/rides', icon: Search, label: t('nav.search'), end: true, match: () => false },
        { key: 'orders', to: '/rides/history', icon: ShoppingBag, label: t('nav.orders'), end: true },
        { key: 'profile', to: '/profile', icon: User, label: t('nav.profile'), end: false },
      ]

  const sidebarW = sidebarCollapsed ? 72 : 256

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <motion.aside
        className={cn(
          'hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 z-20 overflow-visible',
          'bg-gradient-to-b from-[#2B0A4A] to-[#0B0614] border-r backdrop-blur-md',
        )}
        animate={{ width: sidebarW }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 30 }}
        style={{
          width: sidebarW,
          borderRightColor: 'rgba(255,255,255,0.08)',
          boxShadow: `inset -1px 0 0 rgba(255,255,255,0.04), 8px 0 24px -16px ${accent}`,
        }}
      >
        <div
          className={cn(
            'flex items-center min-h-[64px]',
            sidebarCollapsed ? 'justify-center px-2 pt-5 pb-3' : 'justify-between px-5 pt-5 pb-4',
          )}
        >
          {!sidebarCollapsed && (
            <div className="flex items-center min-w-0">
              <BrandLogo variant={inRides ? 'rides' : 'go'} size={104} animated={false} />
            </div>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-expanded={!sidebarCollapsed}
            aria-label={sidebarCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
            className="shrink-0 p-2 rounded-input text-vice-muted hover:text-vice-text hover:bg-white/5 transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {!sidebarCollapsed && (
          <div className="px-5 pb-2">
            <ProductSwitch />
          </div>
        )}

        <nav className={cn('flex flex-col gap-1 mt-1', sidebarCollapsed ? 'px-2' : 'px-3')}>
          {nav.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.end}
              title={sidebarCollapsed ? item.label : undefined}
              className={({ isActive }) => {
                const active = 'match' in item && item.match ? item.match() : isActive
                return cn(
                  'group relative flex items-center gap-3 rounded-input text-sm transition-colors',
                  sidebarCollapsed ? 'justify-center p-2.5' : 'px-3 py-2.5',
                  active
                    ? 'bg-white/12 text-vice-text shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_0_18px_color-mix(in_srgb,var(--accent)_28%,transparent)]'
                    : 'text-vice-muted hover:text-vice-text/90 hover:bg-white/[0.04]',
                )
              }}
              style={{ ['--accent' as string]: accent }}
            >
              <item.icon size={18} aria-hidden="true" />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              {sidebarCollapsed && (
                <span className="pointer-events-none absolute left-full ml-2 z-30 whitespace-nowrap rounded-input bg-vice-violet/95 border border-white/10 px-2 py-1 text-xs text-vice-text opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 shadow-glow [--glow:var(--vice-cyan)]">
                  {item.label}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </motion.aside>

      <motion.div
        className="flex flex-col min-h-screen"
        animate={{ marginLeft: isDesktop ? sidebarW : 0 }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 30 }}
      >
        {/* Header */}
        <header className="sticky top-0 z-30 glass border-b border-white/10 px-4 py-3 flex items-center justify-between md:justify-end">
          <div className="md:hidden font-display text-lg text-vice-text">Vice</div>
          <div className="md:hidden">
            <ProductSwitch />
          </div>
          <div className="hidden md:block">{sidebarCollapsed && <ProductSwitch />}</div>
        </header>

        <main className="flex-1 pb-20 md:pb-6">
          <Outlet />
        </main>

        {/* Mobile bottom tabs */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 glass border-t border-white/10 grid grid-cols-4" aria-label="Principal">
          {nav.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.end}
              className={({ isActive }) => {
                const active = 'match' in item && item.match ? item.match() : isActive
                return cn(
                  'flex flex-col items-center gap-1 py-2 text-[11px] transition-colors',
                  active ? 'text-vice-cyan' : 'text-vice-muted hover:text-vice-text/80',
                )
              }}
            >
              <item.icon size={20} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </motion.div>
    </div>
  )
}
