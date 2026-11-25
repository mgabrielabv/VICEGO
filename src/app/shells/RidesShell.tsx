import { motion } from 'framer-motion'
import { Activity, Bookmark, Car, ChevronLeft, ChevronRight, User } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { BrandLogo } from '../../shared/brand'
import { useMediaQuery } from '../../shared/hooks/useMediaQuery'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { cn } from '../../shared/lib/cn'
import { useAppStore } from '../../shared/stores/appStore'
import { useAppSwitch } from '../switch/useAppSwitch'
import { LiveActivityPill } from './LiveActivityPill'
import { useTrackRoute } from './useTrackRoute'

export function RidesShell() {
  useTrackRoute('rides')
  const reduced = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const { sidebarCollapsed, toggleSidebar } = useAppStore()
  const { switchTo } = useAppSwitch()

  const nav = [
    { key: 'travel', to: '/rides', icon: Car, label: 'Viajar', end: true },
    { key: 'activity', to: '/rides/history', icon: Activity, label: 'Actividad', end: true },
    { key: 'saved', to: '/profile/addresses', icon: Bookmark, label: 'Guardados', end: true },
    { key: 'profile', to: '/profile', icon: User, label: 'Perfil', end: false },
  ]

  const sidebarW = sidebarCollapsed ? 72 : 256

  return (
    <div
      data-app="rides"
      className="min-h-screen relative"
      style={{
        ['--accent' as string]: '#00E5FF',
        ['--accent-alt' as string]: '#7B2FFF',
        ['--glow' as string]: '#00E5FF',
      }}
    >
      <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden="true" style={{ background: 'linear-gradient(180deg, #040816 0%, #071226 35%, #0b1430 70%, #120a2a 100%)' }}>
        <div className="absolute inset-0 opacity-30" style={{ background: 'radial-gradient(600px 300px at 70% 10%, rgba(123,47,255,0.25), transparent 60%), radial-gradient(500px 260px at 20% 20%, rgba(0,229,255,0.18), transparent 60%)' }} />
        <svg className="absolute bottom-0 left-0 right-0 w-full h-[45%] opacity-40" viewBox="0 0 800 240" preserveAspectRatio="none">
          {Array.from({ length: 17 }).map((_, i) => (
            <line key={`v${i}`} x1={400} y1={0} x2={i * 50} y2={240} stroke="#00E5FF" strokeOpacity="0.25" strokeWidth="1" />
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={`h${i}`} x1={0} y1={30 + i * 18} x2={800} y2={30 + i * 18} stroke="#7B2FFF" strokeOpacity={0.08 + i * 0.015} strokeWidth="1" />
          ))}
        </svg>
        <div className="absolute bottom-[35%] left-0 right-0 h-24 flex items-end justify-around opacity-20">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="bg-cyan-200/60" style={{ width: 10 + (i % 4) * 8, height: 20 + (i % 5) * 14, boxShadow: '0 0 12px rgba(0,229,255,0.4)' }} />
          ))}
        </div>
      </div>

      <motion.aside
        className="hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 z-20 overflow-visible bg-gradient-to-b from-[#0b1430] to-[#040816] border-r backdrop-blur-md"
        animate={{ width: sidebarW }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 30 }}
        style={{ width: sidebarW, borderRightColor: 'rgba(255,255,255,0.08)', boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.04), 8px 0 24px -16px #00E5FF' }}
      >
        <div className={cn('flex items-center min-h-[64px]', sidebarCollapsed ? 'justify-center px-2 pt-5 pb-3' : 'justify-between px-5 pt-5 pb-4')}>
          {!sidebarCollapsed && <BrandLogo variant="rides" size={104} animated={false} />}
          <button type="button" onClick={toggleSidebar} aria-expanded={!sidebarCollapsed} aria-label={sidebarCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'} className="shrink-0 p-2 rounded-input text-vice-muted hover:text-vice-text hover:bg-white/5 transition-colors">
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
        {!sidebarCollapsed && (
          <div className="px-5 pb-3">
            <button type="button" onClick={() => switchTo({ to: 'go' })} className="w-full text-left text-xs px-3 py-2 rounded-input bg-vice-orange/10 text-vice-orange border border-vice-orange/30 hover:bg-vice-orange/15">
              Ir a ViceGO
            </button>
          </div>
        )}
        <nav className={cn('flex flex-col gap-1 mt-1', sidebarCollapsed ? 'px-2' : 'px-3')}>
          {nav.map((item) => (
            <NavLink key={item.key} to={item.to} end={item.end} title={sidebarCollapsed ? item.label : undefined} className={({ isActive }) => cn('group relative flex items-center gap-3 rounded-input text-sm transition-colors', sidebarCollapsed ? 'justify-center p-2.5' : 'px-3 py-2.5', isActive ? 'bg-white/12 text-vice-text shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_0_18px_rgba(0,229,255,0.25)]' : 'text-vice-muted hover:text-vice-text/90 hover:bg-white/[0.04]')}>
              <item.icon size={18} aria-hidden="true" />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </motion.aside>

      <motion.div className="flex flex-col min-h-screen" animate={{ marginLeft: isDesktop ? sidebarW : 0 }} transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 30 }}>
        <header className="sticky top-0 z-30 glass border-b border-white/10 px-4 py-3 flex items-center justify-between md:justify-end">
          <div className="md:hidden flex items-center gap-2"><BrandLogo variant="rides" size={92} animated={false} /></div>
          <button type="button" onClick={() => switchTo({ to: 'go' })} className="md:hidden text-xs px-3 py-1.5 rounded-chip bg-vice-orange/10 text-vice-orange border border-vice-orange/30">ViceGO</button>
          <div className="hidden md:block">
            {sidebarCollapsed && <button type="button" onClick={() => switchTo({ to: 'go' })} className="text-xs px-3 py-1.5 rounded-chip bg-vice-orange/10 text-vice-orange border border-vice-orange/30">Ir a ViceGO</button>}
          </div>
        </header>

        <main className="flex-1 pb-24 md:pb-6"><Outlet /></main>

        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 glass border-t border-white/10 grid grid-cols-4" aria-label="Principal ViceRides">
          {nav.map((item) => (
            <NavLink key={item.key} to={item.to} end={item.end} className={({ isActive }) => cn('flex flex-col items-center gap-1 py-2 text-[11px] transition-colors', isActive ? 'text-vice-cyan' : 'text-vice-muted hover:text-vice-text/80')}>
              <item.icon size={20} aria-hidden="true" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </motion.div>
      <LiveActivityPill app="rides" />
    </div>
  )
}
