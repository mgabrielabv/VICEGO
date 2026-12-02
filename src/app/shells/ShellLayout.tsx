import { motion } from 'framer-motion'
import { Bell, ChevronLeft, ChevronRight } from 'lucide-react'
import type { ComponentType } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useMediaQuery } from '../../shared/hooks/useMediaQuery'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { cn } from '../../shared/lib/cn'
import { useAppStore, type Product } from '../../shared/stores/appStore'
import type { IconProps } from '../../shared/ui'
import { ProductSwitch } from '../layouts/ProductSwitch'
import { LiveActivityPill } from './LiveActivityPill'
import { ProductMark } from './ProductMark'
import { useTrackRoute } from './useTrackRoute'

export type ShellNavItem = {
  key: string
  to: string
  label: string
  icon: ComponentType<IconProps>
  end?: boolean
  badge?: number
}

type Props = {
  app: Product
  nav: ShellNavItem[]
  /** Keeps the product experience in its own theme instead of following the global one. */
  forceDark?: boolean
}

export function ShellLayout({ app, nav, forceDark = false }: Props) {
  useTrackRoute(app)
  const reduced = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const { sidebarCollapsed, toggleSidebar, liveActivity } = useAppStore()
  const sidebarWidth = sidebarCollapsed ? 76 : 248
  const tween = reduced ? { duration: 0 } : { type: 'spring' as const, stiffness: 320, damping: 32 }

  return (
    <div
      data-app={app}
      data-rides-dark={app === 'rides' && forceDark ? 'true' : undefined}
      className="min-h-screen bg-app-bg text-app-text"
    >
      <motion.aside
        className={cn(
          'fixed inset-y-0 left-0 z-20 hidden flex-col bg-app-surface/95 shadow-card backdrop-blur-xl md:flex dark:border-r dark:border-app-border',
          forceDark && 'border-r border-app-border',
        )}
        animate={{ width: sidebarWidth }}
        initial={false}
        transition={tween}
        style={{ width: sidebarWidth }}
      >
        <div className={cn('flex items-center min-h-[72px]', sidebarCollapsed ? 'justify-center px-3' : 'justify-between px-5')}>
          {!sidebarCollapsed && (
            <Link to="/" aria-label="Volver al ecosistema VICE" className="transition-opacity hover:opacity-80">
              <ProductMark variant={app} />
            </Link>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-expanded={!sidebarCollapsed}
            aria-label={sidebarCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-input bg-app-elevated/80 text-app-muted transition-colors hover:bg-app-elevated hover:text-app-text"
          >
            {sidebarCollapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
        </div>

        <nav className={cn('mt-2 flex flex-col gap-1', sidebarCollapsed ? 'px-3' : 'px-4')} aria-label={`Navegación ${app === 'go' ? 'ViceGO' : 'ViceRides'}`}>
          {nav.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.end}
              title={sidebarCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-input text-sm font-medium transition-colors duration-200',
                  sidebarCollapsed ? 'justify-center p-3' : 'px-3.5 py-2.5',
                  isActive
                    ? 'bg-app-accent/10 text-app-accent font-semibold'
                    : 'text-app-muted hover:bg-app-elevated/70 hover:text-app-text',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-app-accent" aria-hidden="true" />}
                  <span className="relative inline-flex">
                    <item.icon size={19} className={isActive ? 'text-app-accent' : undefined} />
                    {!!item.badge && item.badge > 0 && (
                      <span className="absolute -right-2 -top-2 min-w-[17px] rounded-full bg-app-accent px-1 text-center text-[10px] font-semibold leading-[17px] text-white">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {!sidebarCollapsed && (
          <div className="mt-auto p-4">
            <Link
              to="/"
              className="block rounded-card bg-app-elevated/85 p-4 transition-colors hover:bg-app-elevated"
            >
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-app-accent" aria-hidden="true" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-app-muted">Ecosistema VICE</p>
              </div>
              <p className="mt-2 text-sm font-medium leading-snug text-app-text">
                {app === 'go' ? 'Antojos al instante' : 'Viajes a tu medida'}
              </p>
              <p className="mt-1 text-xs text-app-muted">Vuelve al inicio para cambiar entre ViceGO y ViceRides.</p>
            </Link>
          </div>
        )}
      </motion.aside>

      <motion.div
        className="relative z-10 flex min-h-screen flex-col"
        animate={{ marginLeft: isDesktop ? sidebarWidth : 0 }}
        initial={false}
        transition={tween}
        style={{ marginLeft: isDesktop ? sidebarWidth : 0 }}
      >
        <header className="sticky top-0 z-30 bg-app-bg/90 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-3 px-4 md:px-8">
            <div className="md:hidden">
              <Link to="/" aria-label="Volver al ecosistema VICE">
                <ProductMark variant={app} compact={false} />
              </Link>
            </div>
            <div className="hidden items-center gap-2.5 md:flex">
              <span className="h-2 w-2 rounded-full bg-app-accent" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-app-muted">
                {app === 'go' ? 'Delivery gastronómico' : 'Movilidad urbana'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/notifications"
                aria-label="Notificaciones"
                className="relative grid h-9 w-9 place-items-center rounded-full bg-app-elevated/80 text-app-muted transition-colors hover:bg-app-elevated hover:text-app-text"
              >
                <Bell size={18} aria-hidden="true" />
                {liveActivity && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-app-accent" aria-hidden="true" />
                )}
              </Link>
              <ProductSwitch compact={!isDesktop} />
            </div>
          </div>
        </header>

        <main className="flex-1 pb-24 md:pb-10">
          <Outlet />
        </main>
      </motion.div>

      <nav
        className={cn(
          'fixed bottom-0 left-0 right-0 z-30 grid bg-app-surface/95 shadow-[0_-4px_24px_rgba(23,24,39,0.06)] backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden dark:border-t dark:border-app-border',
          forceDark && 'border-t border-app-border',
        )}
        style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}
        aria-label={`Principal ${app === 'go' ? 'ViceGO' : 'ViceRides'}`}
      >
        {nav.map((item) => (
          <NavLink
            key={item.key}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors duration-200',
                isActive ? 'text-app-accent' : 'text-app-muted hover:text-app-text',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-app-accent"
                    aria-hidden="true"
                  />
                )}
                <span className="relative inline-flex">
                  <item.icon size={20} />
                  {!!item.badge && item.badge > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 min-w-[17px] rounded-full bg-app-accent px-1 text-center text-[10px] font-semibold leading-[17px] text-white">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span className="max-w-full truncate px-1">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <LiveActivityPill app={app} />
      <div id="vice-overlay-root" />
    </div>
  )
}
